"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { FiArrowLeft, FiArrowRight, FiExternalLink, FiImage } from "react-icons/fi";
import { FaGithub } from "react-icons/fa6";
import { gsap, useGSAP, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { endEnter, flipToList, isEntering } from "@/lib/flip-route";
import AccentLink, { wireUnderlines } from "@/components/AccentLink";
import ProjectImage from "@/components/ProjectImage";
import { Badge } from "@/components/ui/badge";
import { projects, type Media, type Project, type Shot } from "@/data/projects";

// label → 아이콘 매핑. 키를 Project["links"]의 label 유니온으로 묶어
// 누락 시 렌더에서 터지지 않고 빌드가 깨지게 한다 (Contact.tsx와 같은 패턴)
export const linkIcons: Record<Project["links"][number]["label"], IconType> = {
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
  // 하단 '다음 프로젝트' — 마지막이면 처음으로 돈다
  const next = projects[(projects.findIndex((p) => p.slug === project.slug) + 1) % projects.length];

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
          {[period, project.role].join(" · ")}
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
        <p data-lead className="mt-10 max-w-[52ch] text-pretty break-keep text-lead text-text">
          {project.overview}
        </p>

        {/* 스택·링크는 머리에 둔다(구성안 — 상단 요약에 Live·GitHub).
            카테고리: 배지 목록 — sm 이상은 subgrid 2열(카테고리 | 배지), 미만은
            위아래(묶음 안 8px < 묶음 사이 20px — 같으면 카테고리가 어느 배지 것인지
            흐려진다). <li>의 flex는 배지가 inline-block이라 남는 디센더 틈
            (실측 li 27 대 배지 25)을 없앤다 */}
        <dl className="mt-10 flex flex-col gap-y-5 sm:grid sm:grid-cols-[auto_1fr] sm:gap-x-8 sm:gap-y-4">
          {project.techStack.map(({ category, items }) => (
            <div
              key={category}
              className="flex flex-col gap-y-2 sm:col-span-2 sm:grid sm:grid-cols-subgrid"
            >
              <dt className="font-mono text-meta text-text-muted sm:pt-1">{category}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {items.map((tag) => (
                    <li key={tag} className="flex">
                      <Badge>{tag}</Badge>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
        <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-6">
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

      {/* 목차 3열 + 본문 9열(lg). 목차는 데스크톱에서 옆에 고정(sticky — 상세는
          스무더가 없는 네이티브 스크롤이라 산다), 그 아래는 본문 위 가로 이동
          링크로 흐른다 — 마크업 하나. 해시는 layout 인라인 스크립트가 지운다
          (replaceState라 스크롤은 그대로 남는다) */}
      <div className="mt-24 grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <nav aria-label="목차" className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <ol className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col lg:gap-y-4">
            {project.body.map((block, i) => (
              <li key={block.title}>
                <a
                  href={`#part-${i + 1}`}
                  className="flex gap-3 font-mono text-meta text-text-muted transition-colors duration-200 hover:text-accent active:opacity-70"
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {/* 한글 제목은 본문 서체 — mono의 넓은 공백이 어절을 벌린다 */}
                  <span className="font-sans tracking-normal text-text">{block.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* 62ch는 글에만 건다 — 그림은 9열 전폭을 쓴다(3열 칸이 190px로 줄지 않게) */}
        <div className="lg:col-span-9">
          {/* 장 = 번호 + h2 + 그림(선택) + 항목(h3 선택 + 글머리). 구분선으로 장을 나눈다.
              scroll-mt — 목차로 건너뛰면 장 머리가 화면 top에 붙지 않게.
              data-para는 장에 — 한 덩어리로 뜬다 */}
          {project.body.map((block, i) => (
            <section
              key={block.title}
              id={`part-${i + 1}`}
              data-para
              className="mt-16 scroll-mt-24 border-t border-border pt-10 first:mt-0"
            >
              <p className="font-mono text-meta text-text-muted">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-3 font-display text-lead text-text">{block.title}</h2>
              {block.media && <Figure media={block.media} />}
              {block.items.map((item, j) => (
                <div key={item.heading ?? j} className="mt-6 max-w-[62ch]">
                  {item.heading && (
                    <h3 className="text-pretty text-body font-semibold text-text">
                      {item.heading}
                    </h3>
                  )}
                  {/* preflight가 list-style을 지워 disc·들여쓰기를 직접 건다 */}
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-pretty break-keep text-body text-text marker:text-text-muted first:mt-0">
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>

      {/* 하단 — 목록으로 / 다음 프로젝트(구성안). router.back()이 아니라 링크:
          직접 진입한 방문자에게 back()은 사이트 밖으로 나간다(§6.4).
          위 본문과 128px을 벌려 "본문이 끝났다"를 간격으로 말한다 */}
      <div className="mt-32 flex flex-wrap items-center justify-between gap-6">
        <AccentLink href="/#work" onClick={backToList}>
          <FiArrowLeft aria-hidden />
          PROJECT
        </AccentLink>
        {next.slug !== project.slug && (
          <AccentLink href={`/projects/${next.slug}`}>
            NEXT · {next.title}
            <FiArrowRight aria-hidden />
          </AccentLink>
        )}
      </div>
    </main>
  );
}

// 그림 한 칸 — 이미지는 원본 비율로 칸 폭을 채운다(import가 width·height를 넣어 자리를 미리 잡는다).
// image 없으면 16:9 점선 자리에 alt를 대체 텍스트로 띄운다
function ShotFrame({ shot }: { shot: Shot }) {
  if (shot.image) {
    return (
      <Image
        src={shot.image}
        alt={shot.alt}
        sizes="(min-width: 1024px) 60vw, 100vw"
        unoptimized
        className="h-auto w-full bg-bg-elevated"
      />
    );
  }
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-bg-elevated">
      {/* 이미지 준비 전 자리 — 점선이 "아직 빈칸"임을 말한다 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 border border-dashed border-border p-6 text-center">
        <FiImage aria-hidden className="text-text-muted" />
        <p className="text-pretty break-keep text-meta tracking-normal text-text-muted">{shot.alt}</p>
      </div>
    </div>
  );
}

// 장 그림 — image 전폭 / compare BEFORE·AFTER 2열 / steps N열
function Figure({ media }: { media: Media }) {
  if (media.kind === "image") {
    return (
      <figure className="mt-6">
        <ShotFrame shot={media.shot} />
        {media.shot.label && (
          <figcaption className="mt-3 text-meta tracking-normal text-text-muted">{media.shot.label}</figcaption>
        )}
      </figure>
    );
  }
  if (media.kind === "compare") {
    // AFTER만 accent — 장마다 accent 하나(§13.8)
    const cells = [
      { tag: "BEFORE", shot: media.before, tone: "text-text-muted" },
      { tag: "AFTER", shot: media.after, tone: "text-accent" },
    ];
    return (
      <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
        {cells.map(({ tag, shot, tone }) => (
          <figure key={tag}>
            <figcaption className={`mb-3 font-mono text-meta ${tone}`}>{tag}</figcaption>
            <ShotFrame shot={shot} />
          </figure>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 md:grid-cols-3">
      {media.shots.map((shot) => (
        <figure key={shot.alt}>
          <ShotFrame shot={shot} />
          {shot.label && (
            <figcaption className="mt-3 text-center text-meta tracking-normal text-text">{shot.label}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
