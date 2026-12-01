"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiExternalLink, FiLayout } from "react-icons/fi";
import { FaGithub } from "react-icons/fa6";
import {
  LuChartColumn,
  LuLayers,
  LuLayoutGrid,
  LuMessagesSquare,
  LuShare2,
  LuShieldCheck,
  LuTerminal,
  LuWorkflow,
  LuPlus,
} from "react-icons/lu";
import { gsap, useGSAP, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { endEnter, flipToList, isEntering } from "@/lib/flip-route";
import AccentLink, { wireUnderlines } from "@/components/AccentLink";
import ProjectImage from "@/components/ProjectImage";
import { Badge } from "@/components/ui/badge";
import {
  projects,
  SECTIONS,
  type ArchNode,
  type Block,
  type Engineering,
  type FeatureIcon,
  type Overview,
  type Project,
  type Shot,
} from "@/data/projects";

// label → 아이콘 매핑. 키를 Project["links"]의 label 유니온으로 묶어
// 누락 시 렌더에서 터지지 않고 빌드가 깨지게 한다 (Contact.tsx와 같은 패턴)
export const linkIcons: Record<Project["links"][number]["label"], IconType> = {
  Live: FiExternalLink,
  Repository: FaGithub,
};

// Core Features 아이콘 이름 → 컴포넌트. 데이터는 이름만 갖는다(서버 → 클라이언트 직렬화)
const featureIcons: Record<FeatureIcon, IconType> = {
  grid: LuLayoutGrid,
  workflow: LuWorkflow,
  layers: LuLayers,
  share: LuShare2,
  terminal: LuTerminal,
  chart: LuChartColumn,
  messages: LuMessagesSquare,
  shield: LuShieldCheck,
  plus: LuPlus,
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
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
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
    <main ref={root} className="relative mx-auto max-w-content px-gutter pt-section pb-section-end">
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
        <h1 data-title className="mt-6 text-balance font-display text-display-section uppercase [--text-scale:0.80]">
          {project.title}
        </h1>
        {/* 상세의 글에는 ch 폭 상한(max-w-[Nch])을 두지 않는다 — 글은 자기 칸 폭을 다 쓰고
            칸보다 길 때만 줄을 바꾼다(2026-11-30 사용자 요청). 강제 nowrap은 좁은 화면에서
            가로 넘침을 만들어 쓰지 않는다. 새 글 요소를 넣을 때도 상한을 걸지 않는다.
            읽는 글은 muted가 아니라 본문 밝기다 — #757575는 검정에서 4.56:1로
            AA는 넘지만 AAA에 못 미쳐 긴 글에서 눈이 빨리 지친다.
            muted는 메타(기간·스택)에만 남긴다 */}
        <p data-lead className="mt-10 text-pretty break-keep text-lead text-text">
          {project.overview}
        </p>

        {/* 스택·링크는 머리에 둔다(구성안 — 상단 요약에 Live·GitHub).
            카테고리: 배지 목록 — sm 이상은 subgrid 2열(카테고리 | 배지), 미만은
            위아래(묶음 안 8px < 묶음 사이 20px — 같으면 카테고리가 어느 배지 것인지
            흐려진다). <li>의 flex는 배지가 inline-block이라 남는 디센더 틈
            (실측 li 27 대 배지 25)을 없앤다 */}
        <dl className="mt-10 flex flex-col gap-y-5 sm:grid sm:grid-cols-[auto_1fr] sm:gap-x-8 sm:gap-y-4">
          {project.techStack.map(({ category, items }) => (
            <div key={category} className="flex flex-col gap-y-2 sm:col-span-2 sm:grid sm:grid-cols-subgrid">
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
            {SECTIONS.map((section, i) => (
              <li key={section.key}>
                <a
                  href={`#${section.key}`}
                  className="flex gap-3 font-mono text-meta text-text-muted transition-colors duration-200 hover:text-accent active:opacity-70"
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-sans tracking-normal text-text">{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* 본문 — 고정 6장(2026-11-25, 사용자 시안). 장 = 번호(accent) + 영문 제목 +
            질문 + 글. 장마다 위 구분선으로 나눈다. scroll-mt — 목차로 건너뛰면
            장 머리가 화면 top에 붙지 않게. data-para는 장에 — 한 덩어리로 뜬다.
            소제목(본문 h3 전부) 왼쪽 accent 막대는 여기서 일괄로 건다(2026-12-01 사용자 시안) —
            h3에 개별로 걸지 마라. h2(장 제목)·h4(번호 카드 제목)는 태그로 빠진다 */}
        <div className="lg:col-span-9 [&_h3]:border-l-3 [&_h3]:border-accent [&_h3]:pl-3">
          {SECTIONS.map((section, i) => (
            <section
              key={section.key}
              id={section.key}
              data-para
              className="scroll-mt-24 border-t border-border py-12 first:pt-10"
            >
              <h2 className="flex items-baseline gap-3">
                <span className="font-mono text-lead text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-display-item [--text-scale:0.8]">{section.title}</span>
              </h2>
              <p className="mt-4 text-lead font-semibold text-text">{section.question}</p>
              {section.key === "overview" ? (
                <OverviewBody overview={project.body.overview} />
              ) : section.key === "engineering" ? (
                <EngineeringBody engineering={project.body.engineering} />
              ) : (
                project.body[section.key].map((block, j) => (
                  <div key={block.heading ?? j} className="mt-6">
                    {block.heading && (
                      <h3 className="text-pretty break-keep text-body font-semibold text-text">{block.heading}</h3>
                    )}
                    <Points points={block.points} />
                  </div>
                ))
              )}
              {section.key === "solution" && project.features.length > 0 && (
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {project.features.map((shot) => (
                    <FeatureCard key={shot.alt} shot={shot} />
                  ))}
                </div>
              )}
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

// Solution 장 핵심 기능 카드 — 이미지가 있으면 원본 비율로, 없으면 아이콘 + 이름 자리
function FeatureCard({ shot }: { shot: Shot }) {
  if (shot.image) {
    return (
      <figure>
        <Image
          src={shot.image}
          alt={shot.alt}
          sizes="(min-width: 640px) 50vw, 100vw"
          unoptimized
          className="h-auto w-full rounded-lg bg-bg-elevated"
        />
        <figcaption className="mt-3 text-center text-meta tracking-normal text-text-muted">{shot.alt}</figcaption>
      </figure>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-bg-elevated px-6 py-8 text-center">
      <FiLayout aria-hidden className="text-text-muted" />
      <p className="text-pretty break-keep text-body text-text-muted">{shot.alt}</p>
    </div>
  );
}

// Overview 장 — 세 주제는 글 한 단락, Core Features는 아이콘 카드 2열(사용자 시안, 2026-11-30).
// 아이콘은 accent다(2026-12-01 사용자 지시 — §13.8 예산 3개를 넘는 것을 감수했다)
function OverviewBody({ overview }: { overview: Overview }) {
  const topics = [
    ["Product", overview.product],
    ["Target", overview.target],
    ["Core Value", overview.value],
  ] as const;
  return (
    <>
      {topics.map(([title, text]) => (
        <div key={title} className="mt-8">
          <h3 className={subheadClass}>{title}</h3>
          <p className="mt-2 text-pretty break-keep text-body text-text">{text}</p>
        </div>
      ))}
      <div className="mt-10">
        <h3 className={subheadClass}>Core Features</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {overview.features.map(({ icon, title, description }) => {
            const Icon = featureIcons[icon];
            return (
              <li key={title} className="rounded-lg bg-bg-elevated p-6">
                <Icon aria-hidden className="size-6 text-accent" />
                <p className="mt-4 break-keep text-body font-semibold text-text">{title}</p>
                <p className="mt-1 text-pretty break-keep text-body text-text-muted">{description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

// 상세 본문 소제목(h3) 규격 — Overview 주제·Core Features·Engineering 소단원 공용.
// 글자를 accent로 칠했다가 사용자 판단으로 되돌렸다(2026-12-01). 왼쪽 막대는 본문 컨테이너가 건다
const subheadClass = "font-display text-lead font-semibold text-text";

// 글머리 목록 — preflight가 list-style을 지워 disc·들여쓰기를 직접 건다
function Points({ points }: { points: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-pretty break-keep text-body text-text marker:text-text-muted first:mt-0">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

// Engineering 소단원 머리 — 영문 제목 + 질문(muted)
function SubHead({ title, question }: { title: string; question: string }) {
  return (
    <>
      <h3 className={subheadClass}>{title}</h3>
      <p className="mt-1 text-body text-text-muted">{question}</p>
    </>
  );
}

// 번호 카드 목록 — Architecture Decisions·Implementation 공용
function BlockCards({ blocks }: { blocks: Block[] }) {
  return (
    <div className="mt-6 flex flex-col gap-4">
      {blocks.map((block, i) => (
        <div key={block.heading ?? i} className="rounded-lg border border-border p-6">
          {block.heading && (
            <h4 className="text-pretty break-keep text-body font-semibold text-text">
              {String(i + 1).padStart(2, "0")}. {block.heading}
            </h4>
          )}
          <Points points={block.points} />
        </div>
      ))}
    </div>
  );
}

// 개념도 상자 — core만 accent 틴트(장당 accent 하나)
function ArchBox({ node, core = false }: { node: ArchNode; core?: boolean }) {
  return (
    <div
      className={
        core
          ? "rounded-lg border border-accent/60 bg-accent/[0.07] px-6 py-4 text-center"
          : "rounded-lg border border-border bg-bg-elevated px-4 py-4 text-center"
      }
    >
      <p className="break-keep text-body font-semibold text-text">{node.name}</p>
      {node.role && <p className="mt-1 break-keep text-meta tracking-normal text-text-muted">{node.role}</p>}
    </div>
  );
}

// 세로 연결선 — 직접 SVG 대신 1px 테두리(직접 SVG는 DrawSVG 전용 규칙)
function VLine({ className = "h-8" }: { className?: string }) {
  return <div aria-hidden className={`mx-auto w-px bg-border ${className}`} />;
}

// 갈래 칸 수 → sm 열 클래스(Tailwind는 정적 문자열만 컴파일한다)
const archCols: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

// Engineering 장 — 개념도 → 설계 결정 → 구현(사용자 시안, 2026-11-25)
function EngineeringBody({ engineering }: { engineering: Engineering }) {
  const { top, edge, core, children } = engineering.architecture;
  const n = children.length;
  return (
    <>
      <div className="mt-10">
        <SubHead title="Architecture" question="시스템은 어떻게 구성되어 있는가?" />
        <figure className="mt-6 rounded-xl border border-border px-4 py-8 sm:px-8">
          <div className="mx-auto flex max-w-sm flex-col">
            <ArchBox node={top} />
            {/* 연결 라벨은 선 위에 얹고 배경으로 선을 가린다 — 선 사이에 끼우면 글자를 관통해 보였다 */}
            <div className="relative flex justify-center">
              <VLine className={edge ? "h-16" : "h-8"} />
              {edge && (
                <p className="absolute top-1/2 -translate-y-1/2 text-balance break-keep bg-bg px-2 text-center text-meta tracking-normal text-text-muted">
                  {edge}
                </p>
              )}
            </div>
            <FiArrowDown aria-hidden className="mx-auto -mt-2 mb-1 text-text-muted" />
            <ArchBox node={core} core />
          </div>
          <VLine />
          {/* 갈래 — sm 이상은 가로 막대가 첫·끝 칸 중앙을 잇는다(칸 폭의 절반만큼 안쪽).
              좁은 화면은 세로로 쌓고 막대를 숨긴다 */}
          <div className="relative">
            <div
              aria-hidden
              className="absolute top-0 hidden h-px bg-border sm:block"
              style={{ left: `${50 / n}%`, right: `${50 / n}%` }}
            />
            <div className={`grid gap-4 sm:gap-6 ${archCols[n] ?? "sm:grid-cols-3"}`}>
              {children.map((node) => (
                <div key={node.name} className="flex flex-col">
                  <VLine className="hidden h-6 sm:block" />
                  <ArchBox node={node} />
                </div>
              ))}
            </div>
          </div>
        </figure>
      </div>

      <div className="mt-12">
        <SubHead title="Architecture Decisions" question="왜 이러한 구조로 설계했는가?" />
        <BlockCards blocks={engineering.decisions} />
      </div>

      <div className="mt-12">
        <SubHead title="Implementation" question="핵심 기능을 기술적으로 어떻게 구현했는가?" />
        {/* 시안대로 두 묶음 — 구현 설명과 문제 → 해결 이야기를 한 목록에 섞으면 카드 제목과 내용이 어긋났다 */}
        {/* 한글 라벨은 본문 서체 — mono의 넓은 공백이 어절을 벌린다 */}
        <p className="mt-6 font-sans text-meta tracking-normal text-text-muted">핵심 기능 구현</p>
        <BlockCards blocks={engineering.implementation} />
        <p className="mt-8 font-mono text-meta text-text-muted">Technical Challenges</p>
        <BlockCards blocks={engineering.challenges} />
      </div>
    </>
  );
}
