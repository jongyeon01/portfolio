"use client";

import { useRef, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { FiArrowLeft, FiExternalLink } from "react-icons/fi";
import { FaGithub } from "react-icons/fa6";
import { gsap, useGSAP, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { endEnter, flipToList, isEntering } from "@/lib/flip-route";
import AccentLink, { wireUnderlines } from "@/components/AccentLink";
import ProjectImage from "@/components/ProjectImage";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/data/projects";

// label → 아이콘 매핑. 키를 Project["links"]의 label 유니온으로 묶어
// 누락 시 렌더에서 터지지 않고 빌드가 깨지게 한다 (Contact.tsx와 같은 패턴)
const linkIcons: Record<Project["links"][number]["label"], IconType> = {
  Live: FiExternalLink,
  Repository: FaGithub,
};

/**
 * ProjectDetail — /projects/[slug]의 본문 (§6.4).
 * ScrollSmoother wrapper가 없다: 상세까지 물리면 라우트 전환마다
 * wrapper를 재생성해야 한다(§5.2 함정 5).
 *
 * 스무더가 없으므로 data-speed 패럴랙스도 핀도 쓰지 않는다.
 * **메타·제목·개요는 진입 연출이 없다(2026-10-20 제거)** — 첫 페인트부터 최종 상태다.
 * 히어로만 목록에서 덮고 들어온 경우 accent 판이 빠져나가며 열린다(2026-10-30).
 * 프레임 박스는 건드리지 않는다 — 복귀 Flip 클론의 출발점이다.
 */
export default function ProjectDetail({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const period = `${project.period.start} – ${project.period.end ?? "현재"}`;

  // 뒤로 가기 — 히어로를 띄운 채 목록의 제 행으로 돌려보낸다(§7 공간 일관성:
  // 들어온 길로 나간다). 목록 진입과 같은 modifier·중클릭 방어를 쓴다
  function backToList(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const frame = root.current?.querySelector<HTMLElement>("[data-frame]");
    if (!frame) return;

    event.preventDefault();
    flipToList(frame, project.slug); // reduced면 클론 없이 통과한다
    // 해시 없이 보낸다 — 스무더가 body.style.height를 잡아 네이티브 앵커가
    // 죽어 있어(flip-route.ts) `/#work`는 주소만 목록을 가리키고 실제로는
    // 아무 일도 안 했다. 그 주소를 복사해 새로 열면 첫 방문으로 보고 맨 위로
    // 보낸다. 스크롤 복원은 landOnList가 맡는다.
    // href는 `/#work` 그대로 둔다 — JS 없는 경로·중클릭·새 탭의 유일한 길이고,
    // 거기서는 스무더가 없어 네이티브 앵커가 정상 동작한다
    router.push("/");
  }

  useGSAP(
    () => {
      // 목록에서 판으로 덮고 들어왔는가 — 본문에서 동기로 굳힌다(목록의 returning과 같은 이유)
      const entering = isEntering(project.slug);
      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        // reduced — 마크업이 이미 최종 상태다(K10). 아무것도 숨기지 않는다
        if (!el || ctx.conditions?.reduced) return;

        const listeners = new AbortController();
        wireUnderlines(el, listeners.signal);

        // 목록이 덮어 둔 판을 이어받아 빠져나가며 사진을 연다 — 목록 진입과 같은
        // 판·클립·duration이다. 레이아웃 이펙트라 첫 페인트부터 판이 덮고 있다
        const photo = el.querySelector<HTMLElement>("[data-photo]");
        const wipe = el.querySelector<HTMLElement>("[data-wipe]");
        if (entering && photo && wipe) {
          gsap.set(wipe, { opacity: 1 });
          gsap
            .timeline({ onComplete: endEnter })
            .fromTo(wipe, { xPercent: 0 }, { xPercent: 100, duration: DUR.hero, ease: EASE.settle })
            .fromTo(
              photo,
              { clipPath: "inset(0% 100% 0% 0%)" },
              // 판보다 3% 짧게 — 두 모서리가 겹쳐 실틈이 드러나지 않게(목록과 같다)
              { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.hero * 0.97, ease: EASE.settle },
              0,
            )
            // 다 빠진 판은 끈다 — 소수점 프레임 경계에 주황 실선이 남는다(목록과 같다)
            .set(wipe, { opacity: 0 });
        }

        // 본문 문단은 **한 트리거에 stagger**로 묶는다. 문단마다 트리거를 걸면
        // 이 페이지 길이(1440에서 약 2000px)로는 넷이 거의 동시에 걸려,
        // 트리거 넷을 쓰고도 눈에는 한 번의 페이드로 보였다.
        // 개요(data-lead)는 여기 없다 — 제목과 함께 첫 화면부터 정적으로 선다.
        // once — 되감기면 오르내릴 때마다 문단이 다시 뛴다.
        // fromTo인 이유는 CLAUDE.md 핵심 원칙 참조(refresh가 from의 중간값을 굳힌다)
        const paragraphs = gsap.utils.toArray<HTMLElement>("[data-para]", el);
        const fades = paragraphs.length
          ? [
              gsap.fromTo(
                paragraphs,
                { y: 24, autoAlpha: 0 },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: DUR.base,
                  ease: EASE.settle,
                  stagger: STAGGER.row,
                  scrollTrigger: {
                    trigger: paragraphs[0],
                    start: "top 85%",
                    once: true,
                  },
                },
              ),
            ]
          : [];

        return () => {
          listeners.abort();
          fades.forEach((fade) => {
            fade.scrollTrigger?.kill();
            fade.kill();
          });
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // 목록(#work)과 같은 max-w-content·거터를 써야 Flip 클론이 걷히는 순간
  // 프레임이 어긋나지 않는다(§6.2). pb 광학 보정도 목록과 짝을 맞춘다
  return (
    <main
      ref={root}
      className="relative mx-auto max-w-content px-gutter pt-section pb-section-end"
    >
      {/* 상단 복귀 — 전폭 16:9 히어로가 첫 화면을 다 먹어서, 하단 링크만으로는
          돌아갈 길이 브라우저 뒤로가기뿐이었다.
          **흐름에서 빼야 한다**: flip-route가 상세 히어로의 목적지 top을
          main의 padding-top으로 예측하므로(flip-route.ts:97) 이 링크가 흐름에
          있으면 이미지가 그만큼 밀려 클론 착지가 어긋난다. pt-section 하한이
          96px이라 pt-10 자리에 16.8px 링크를 얹어도 이미지를 침범하지 않는다 */}
      <div className="absolute inset-x-0 top-0 px-gutter pt-10">
        <AccentLink href="/#work" onClick={backToList}>
          <FiArrowLeft aria-hidden />
          PROJECT
        </AccentLink>
      </div>

      {/* 메인 목록과 같은 프레임을 써야 Flip 클론이 걷히는 순간 크롭이
          어긋나지 않는다(§6.2). 패럴랙스는 없다 — 여긴 스무더가 없다 */}
      <ProjectImage project={project} priority wipe />

      <div className="mt-10 border-t border-border pt-10">
        {/* uppercase 없음 — period에 한글('현재')이 섞이고 role·stack은 데이터가
            이미 대문자라, 변환이 한 글자도 바꾸지 않는 죽은 선언이었다 */}
        <p data-meta className="font-mono text-meta text-text-muted">
          {[period, project.role, ...project.stack].join(" · ")}
        </p>
        {/* text-balance — 제목이 두 줄로 넘어갈 때 마지막 줄에 단어 하나만
            남는 고아를 막는다(짧은 제목에서는 아무 일도 하지 않는다) */}
        {/* --text-scale 0.80 — 메인의 PROJECT·CONTACT 라벨과 같은 값이다
            (사용자 판단). 같은 티어를 쓰는 error·not-found는 안 따라간다 —
            그쪽은 라벨이 아니라 그 화면의 유일한 문구다 */}
        <h1
          data-title
          className="mt-6 text-balance font-display text-display-section uppercase [--text-scale:0.80]"
        >
          {project.title}
        </h1>
        {/* 읽는 글은 muted가 아니라 본문 밝기다 — #757575는 검정에서 4.56:1로
            AA는 넘지만 AAA에 못 미쳐 긴 글에서 눈이 빨리 지친다.
            muted는 메타(기간·스택)에만 남긴다 */}
        <p data-lead className="mt-10 max-w-[52ch] text-pretty text-lead text-text">
          {project.overview}
        </p>
      </div>

      {/* 본문은 왼쪽 8열, 스택·링크는 오른쪽 4열.
          한 컬럼이던 시절 1440에서 오른쪽 45%가 빈 검정이었다 — 본문이
          62ch에서 끊기는데 컨테이너는 120rem이라 남는 폭이 아무 일도 하지
          않았다. 브레이크포인트는 lg(1024) 하나 — 그 아래는 1열로 흐른다 */}
      <div className="mt-24 grid gap-x-16 gap-y-16 lg:grid-cols-12">
        <div className="max-w-[62ch] lg:col-span-8">
          {/* 섹션 = h2 + 항목(h3 선택 + 글머리 목록). data-para는 섹션에 — 한 덩어리로 뜬다 */}
          {project.body.map((block) => (
            <section key={block.title} data-para className="mt-16 first:mt-0">
              <h2 className="font-display text-lead text-text">{block.title}</h2>
              {block.items.map((item, i) => (
                <div key={item.heading ?? i} className="mt-6">
                  {item.heading && (
                    <h3 className="text-pretty text-body font-semibold text-text">
                      {item.heading}
                    </h3>
                  )}
                  {/* preflight가 list-style을 지워 disc·들여쓰기를 직접 건다 */}
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-pretty text-body text-text marker:text-text-muted first:mt-0">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>

        <div className="lg:col-span-4">
          {/* 목록 의미는 <li>가, 표식 규격은 Badge가 갖는다 — 배지가 <li>를
              겸하면 스택이 목록이라는 정보가 마크업에서 사라진다(§13.8).
              <li>의 flex는 장식이 아니다: 배지가 inline-block이라 <li> 안에서
              베이스라인에 앉고 디센더 공간이 2px 남는다(실측 li 27 대 배지 25).
              변환 전에는 <li> 자신이 배지라 없던 틈이다 */}
          <ul className="flex flex-wrap gap-2">
            {project.stack.map((tag) => (
              <li key={tag} className="flex">
                <Badge>{tag}</Badge>
              </li>
            ))}
          </ul>

          <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-6">
            {project.links.map((link) => {
              const Icon = linkIcons[link.label];
              return (
                <li key={link.label}>
                  <AccentLink href={link.href} external>
                    <Icon aria-hidden />
                    {link.label}
                  </AccentLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* router.back()이 아니라 링크 — 상세로 직접 진입한 방문자에게
          back()은 사이트 밖으로 나간다(§6.4).
          상단에도 같은 링크가 있지만 그건 흐름 밖이라 스크롤하면 사라진다 —
          본문 끝에서 나가는 경로는 여기가 맡는다. 위 그리드와 128px을 벌려
          "본문이 끝났다"를 간격으로 말한다(96px 균등이면 구획이 안 갈린다) */}
      <div className="mt-32">
        <AccentLink href="/#work" onClick={backToList}>
          <FiArrowLeft aria-hidden />
          PROJECT
        </AccentLink>
      </div>
    </main>
  );
}
