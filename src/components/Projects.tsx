"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, SplitText, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { flipToDetail, isReturning, landOnList } from "@/lib/flip-route";
import ProjectImage from "@/components/ProjectImage";
import { projects } from "@/data/projects";

/**
 * Projects (§6.2) — 균일한 세로 목록 하나. 수평 핀 트랙은 채택하지 않는다.
 * 세로로 가면 모바일 스크롤 충돌(K4)·핀 중첩(K8)·트랙 x 미갱신(K15)이 소멸하고
 * 프로젝트가 1개든 20개든 같은 레이아웃이 늘어나기만 한다.
 *
 * 행 클릭은 Flip으로 상세 히어로까지 이어 붙인다 — R4의 Flip 요건을 충족하는
 * 유일한 지점이고, 전환 구현은 lib/flip-route.ts가 갖는다.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();
  const total = projects.length;

  // 행 클릭 — 대표 이미지를 상세 자리로 띄우면서 동시에 라우트를 민다(§6.2 ④).
  // modifier·중클릭은 가로채지 않는다. 새 탭으로 열려야 한다
  function openDetail(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    // 좌클릭 외(중클릭 = 새 탭)와 modifier는 가로채지 않는다. next/link도
    // which===2를 따로 거르는데, 우리가 먼저 preventDefault 하면 그 방어에 닿지 못한다
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const frame = event.currentTarget.querySelector<HTMLElement>("[data-frame]");
    if (!frame) return;

    event.preventDefault();
    flipToDetail(frame); // reduced면 클론 없이 통과한다
    router.push(`/projects/${slug}`);
  }

  useGSAP(
    () => {
      // 상세에서 돌아온 클론을 이 목록의 제 행에 착지시킨다(§6.2 역방향).
      // 분기 밖에 둔다 — 도착 처리는 MQ와 무관하고, reduced에서는 애초에
      // 클론이 만들어지지 않아 이 호출이 조용히 지나간다
      if (root.current) landOnList(root.current);

      // 복귀 여부는 **여기서 굳힌다.** 아래 행 진입은 fonts.ready 안에서
      // 만들어지는데, 그 시점이면 착지가 이미 끝나 pendingSlug가 지워져
      // isReturning()이 false로 읽힌다 — 그러면 진입이 그대로 재생돼
      // 클론이 걷힌 뒤 행이 48px 아래에서 위로 올라온다(실측: 폰트를 1.5초
      // 늦추자 t=1519에 rowY 48·opacity 0에서 시작했다).
      // 폰트가 캐시된 재방문에서는 fonts.ready가 즉시 resolve돼 안 드러난다
      const returning = isReturning();

      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        // reduced — 마크업이 이미 최종 상태다(K10). 스크럽도 핀도 걸지 않는다
        if (!el || ctx.conditions?.reduced) return;

        const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);
        // 호버 리스너는 signal 하나로 한꺼번에 뗀다 — 해제 함수를 모아 둘 필요가 없다
        const listeners = new AbortController();

        // 진행 게이지 + 위치 카운터. ScrollSmoother는 콘텐츠를 transform으로
        // 옮겨 position:sticky가 붙을 스크롤 자체가 없다 — 고정은 핀이 맡는다.
        // 레일 표시 여부는 MQ.wide로 가른다(= Tailwind lg와 같은 1024).
        // 회전으로 폭이 바뀌면 이 조건이 바뀌어 matchMedia가 다시 돈다
        const rail = el.querySelector<HTMLElement>("[data-rail]");
        const gauge = el.querySelector<SVGLineElement>("[data-gauge]");
        const counter = el.querySelector<HTMLElement>("[data-index]");
        if (ctx.conditions?.wide && rail && gauge && counter) {
          // 섹션 진행률로 스냅하면 화면과 어긋난다 — 범위가 `bottom bottom`까지라
          // 마지막 한 화면만큼 계산이 앞당겨져, 1번 행을 보는 중에 02가 뜬다(실측).
          // 뷰포트 중앙을 지난 마지막 행이 곧 '지금 보고 있는 항목'이다
          const currentRow = () => {
            const mid = window.innerHeight / 2;
            let at = 1;
            rows.forEach((row, i) => {
              if (row.getBoundingClientRect().top <= mid) at = i + 1;
            });
            return at;
          };

          gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: "bottom bottom",
                pin: rail,
                pinSpacing: false,
                scrub: true,
                onUpdate: () => {
                  counter.textContent = String(currentRow()).padStart(2, "0");
                },
              },
            })
            .fromTo(gauge, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", ease: "none" });
        }

        // 호버 — 밝기만 바뀐다. scale은 쓰지 않는다(§13.7)
        if (ctx.conditions?.canHover) {
          rows.forEach((row) => {
            const frame = row.querySelector<HTMLElement>("[data-frame]");
            if (!frame) return;

            // 기본 불투명도는 클래스가 단일 출처다 — 값을 여기 다시 적지 않는다
            const base = gsap.getProperty(frame, "opacity") as number;
            const fade = gsap.quickTo(frame, "opacity", {
              duration: DUR.quick,
              ease: EASE.swift,
            });
            const signal = listeners.signal;
            row.addEventListener("pointerenter", () => fade(1), { signal });
            row.addEventListener("pointerleave", () => fade(base), { signal });
          });
        }

        // 웹폰트가 정착한 뒤에 쪼갠다 — 폴백 폰트로 재면 줄바꿈이 어긋난다(K6).
        // 이 시점에 만든 트윈은 matchMedia 컨텍스트가 못 잡으므로 직접 걷는다
        let cancelled = false;
        const splits: SplitText[] = [];
        const entrances: GSAPTimeline[] = [];

        document.fonts.ready.then(() => {
          if (cancelled) return;

          rows.forEach((row) => {
            const frame = row.querySelector<HTMLElement>("[data-frame]");
            const meta = row.querySelector<HTMLElement>("[data-meta]");
            const title = row.querySelector<HTMLElement>("[data-title]");
            if (!frame || !meta || !title) return;

            const split = SplitText.create(title, { type: "lines", mask: "lines" });
            splits.push(split);

            // once — 되감기면 목록을 오르내릴 때마다 글자가 다시 뛴다.
            // fromTo인 이유는 CLAUDE.md 핵심 원칙 참조(refresh가 from의 중간값을 굳힌다)
            entrances.push(
              gsap
                .timeline({
                  scrollTrigger: { trigger: row, start: "top 85%", once: true },
                })
                // 이미지는 아래에서 위로 걷히는 커튼이다 — 프리로더 커튼과 같은
                // 언어를 재사용한다. **transform이 아니라 clipPath인 이유**:
                // 프레임은 Flip 목적지고 안쪽 오버스캔 박스는 data-speed가 y를
                // 쓰므로(ProjectImage) 둘 중 어디에도 transform을 겹칠 수 없다.
                // clipPath는 레이아웃도 좌표도 움직이지 않아 착지 지점이 고정된다.
                // clearProps로 인라인 값을 걷는다 — inset(0%)라도 남겨 둘 이유가 없다
                .fromTo(
                  frame,
                  { clipPath: "inset(100% 0% 0% 0%)" },
                  {
                    clipPath: "inset(0% 0% 0% 0%)",
                    duration: DUR.reveal,
                    ease: EASE.settle,
                    clearProps: "clipPath",
                  },
                )
                // 커튼이 절반쯤 걷힌 뒤 기간 → 제목이 뒤따른다. `<55%`는 이전
                // 트윈 duration의 **비율**이라 DUR을 바꿔도 순서가 유지된다
                // (초 리터럴을 쓰면 상수와 어긋난다 — duration 리터럴 금지와 같은 이유)
                .fromTo(
                  meta,
                  { y: 16, opacity: 0 },
                  { y: 0, opacity: 1, duration: DUR.base, ease: EASE.settle },
                  "<55%",
                )
                // 행 자신에게는 y·opacity를 걸지 않는다. 예전엔 행 전체가 y:48로
                // 올라왔는데 ① 이미지·기간·제목이 한 덩어리로 떠 시차가 안 읽혔고
                // ② **복귀 경로에서 Flip 목적지가 그 48px만큼 계속 움직였다**
                // (P34, 실측 rowTop 347 → 316). 커튼은 박스를 건드리지 않으므로
                // 그 문제가 구조적으로 사라진다. autoAlpha를 쓰지 않는 이유는
                // 그대로 유효하다 — visibility:hidden은 안쪽 링크를 포커스 대상에서
                // 뺀다(아래 focusin이 진입 전 행의 공백을 메운다)
                .fromTo(
                  split.lines,
                  { yPercent: 100 },
                  {
                    yPercent: 0,
                    duration: DUR.base,
                    ease: EASE.settle,
                    stagger: STAGGER.line,
                  },
                  "<50%",
                ),
            );
          });

          // 복귀 경로에서는 행 진입을 즉시 끝낸다 — 이미 본 목록을 다시 뛰게 할
          // 이유가 없다(프리로더가 커튼을, Hero가 진입을 건너뛰는 것과 같은 판단).
          // 예전에는 이 처리가 **Flip 착지의 전제**이기도 했다: 행이 y:48 → 0으로
          // 흐르는 동안 landOnList의 settle이 좌표 안정을 기다려 클론을 1초간
          // 세워 뒀다(실측 rowTop 347 → 316, 비행 시작 t=1120ms). 커튼으로 바꾼
          // 지금은 진입이 박스를 움직이지 않아 그 의존이 사라졌지만, **클론이
          // 걷히는 순간 목적지 이미지가 절반 잘려 있으면 안 되므로** 여전히 필요하다
          if (returning) entrances.forEach((entrance) => entrance.progress(1));

          // 포커스가 아직 진입 전인 행에 들어오면 그 행의 진입을 즉시 끝낸다.
          // 브라우저의 포커스 스크롤이 ScrollTrigger를 발화시키기는 하지만
          // 그 사이 한 프레임은 opacity 0에 포커스 링만 뜬다 — 키보드 사용자에게
          // "여기 있는데 안 보이는" 상태를 남기지 않는다.
          // rows와 entrances는 같은 순서다(위 forEach가 한 번에 만든다)
          el.addEventListener(
            "focusin",
            (event) => {
              const row = (event.target as HTMLElement).closest("[data-row]");
              const index = row ? rows.indexOf(row as HTMLElement) : -1;
              if (index >= 0) entrances[index]?.progress(1);
            },
            { signal: listeners.signal },
          );
        });

        return () => {
          cancelled = true;
          listeners.abort();
          entrances.forEach((tl) => {
            tl.scrollTrigger?.kill();
            tl.kill();
          });
          splits.forEach((split) => split.revert());
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // max-w-content: 거터만으로는 초광폭에서 이미지가 무한정 커진다(실측 2560에서
  // 2362×1329 — 1440 높이 뷰포트보다 크다). 상세도 같은 값을 써야 Flip이 맞는다.
  // pb가 pt보다 15% 큰 건 광학 보정 — 수치상 대칭은 눈에 아래가 좁아 보인다
  return (
    <section
      id="work"
      ref={root}
      className="relative mx-auto max-w-content px-gutter pt-section pb-section-end"
    >
      {/* SELECTED PROJECT는 n=1에서 거짓이 된다 — PROJECT만 쓴다(§13.6).
          meta·muted면 12px 회색이라 섹션 이름표가 눈에 안 걸린다(사용자 제보) —
          display 티어로 키우고 accent로 칠한다. text-* 유틸은 자간·굵기까지 한
          묶음이라(§13.3) 티어의 -0.025em·700은 mono 대문자에서 뭉쳐 되돌린다 */}
      {/* -ml은 잉크 정렬이다(P33). 레이아웃 박스는 Hero·이미지와 똑같이 72px에
          서지만 모노스페이스 대문자 P는 셀 안쪽 0.084em(100.8px에서 8.47px)에서
          잉크가 시작해 **혼자 들여쓴 것처럼 보인다**(사용자 제보). canvas
          actualBoundingBoxLeft 실측값이며 첫 글자가 바뀌면 다시 잰다 */}
      <p className="-ml-[0.084em] font-mono text-display-section font-medium uppercase tracking-normal text-accent">
        PROJECT
      </p>

      {/* 진행 게이지 — 좌측 거터의 레일(§6.2). 카운터를 라인 위아래로 나눠
          싣는 이유: lg 거터가 51~96px이라 `01 / 02` 한 줄이 물리적으로 안 들어간다.
          lg 미만은 거터가 20~51px이라 레일 자체를 두지 않는다(순수 폭 판정이라
          브레이크포인트가 맞는 도구다). n=1이면 `01 / 01`은 정보가 아니다(§6.2).
          items-start가 없으면 stretch 기본값이 레일을 섹션 높이만큼 늘려
          핀 대상이 화면보다 커진다 — 고정될 것이 없어진다(실측 1884px) */}
      {total > 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-gutter items-start justify-center pt-section lg:flex"
        >
          <div data-rail className="flex flex-col items-center gap-4">
            <span data-index className="font-mono text-micro tabular-nums text-text-muted">
              01
            </span>
            {/* viewBox와 렌더 크기를 1:1로 맞춘다 — 비균등 스케일에서는 브라우저가
                대시 길이를 나눠 선이 여러 조각으로 끊긴다(Phase 3 실패 사례).
                stroke-width도 px가 아니라 사용자 단위다 */}
            <svg width="2" height="96" viewBox="0 0 2 96">
              <line x1="1" y1="0" x2="1" y2="96" strokeWidth="2" className="stroke-border" />
              <line
                data-gauge
                x1="1"
                y1="0"
                x2="1"
                y2="96"
                strokeWidth="2"
                className="stroke-accent"
              />
            </svg>
            <span className="font-mono text-micro tabular-nums text-text-muted">
              {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}

      {/* 행 간격은 li가 갖는다 — a에 first:mt-0을 걸면 a가 늘 li의 유일한
          자식이라 :first-child가 모든 행에 참이 되어 mt-16이 통째로 죽는다.
          그러면 구분선이 앞 행 제목에 0px로 붙어 밑줄처럼 읽힌다(실측).
          data-row에는 slug를 싣는다 — 상세에서 돌아온 클론이 이 값으로
          착지할 행을 찾는다(landOnList). [data-row] 셀렉터는 그대로 산다 */}
      <ul className="mt-32">
        {projects.map((project) => (
          <li key={project.slug} data-row={project.slug} className="mt-32 first:mt-0">
            {/* 행 전체가 링크 — 어디를 눌러도 상세로 간다(§13.6).
                active는 터치용 press 피드백이다 — 호버 페이드는 canHover
                게이트라 터치에서 아예 실행되지 않아, 화면 절반을 차지하는
                주 타깃에 누른 표시가 하나도 없었다(§1 Response) */}
            <Link
              href={`/projects/${project.slug}`}
              onClick={(event) => openDetail(event, project.slug)}
              className="group block border-t border-border pt-10 active:opacity-70"
            >
              {/* 불투명도는 프레임이 갖는다 — 안쪽 이미지는 패럴랙스 transform
                  대상이라 호버 트윈과 같은 요소에 겹치면 안 된다.
                  hover에서 완전히 밝아진다: 행 전체가 클릭 타깃인데 제목 색만
                  바뀌면 화면 절반을 차지하는 이미지가 무반응이라 신호가 약했다.
                  transform이 아니라 opacity인 이유는 위와 같다 */}
              <ProjectImage
                project={project}
                speed="0.9"
                className="opacity-85 transition-opacity duration-300 group-hover:opacity-100"
              />
              {/* uppercase를 걸지 않는다 — 이 문자열은 숫자와 한글('현재')뿐이라
                  대문자 변환이 한 글자도 바꾸지 않는 죽은 선언이었다.
                  mt-6 — 기간·제목은 이미지에 붙은 한 덩어리고, 행 사이는 mt-32라
                  그룹이 눈에 갈린다(이전엔 행 안 40px 대 행 사이 64px이라 뭉쳤다) */}
              <p
                data-meta
                className="mt-6 font-mono text-meta text-text-muted transition-colors duration-200 group-hover:text-text"
              >
                {`${project.period.start} – ${project.period.end ?? "현재"}`}
              </p>
              {/* transform은 걸지 않는다 — SplitText mask:"lines" 래퍼가
                  overflow:clip이라 가로로 밀면 글자가 잘린다. 색만 바꾼다 */}
              <h2
                data-title
                className="mt-4 font-display text-display-item uppercase transition-colors duration-200 group-hover:text-accent"
              >
                {project.title}
              </h2>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
