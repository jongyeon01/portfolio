"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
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
  // 행별 진입 타임라인 — 클릭 시 그 행의 것만 끝내야 해서 slug로 찾는다.
  // useGSAP 안에서 만들고 openDetail(바깥)에서 읽으므로 ref가 통로다
  const entrances = useRef(new Map<string, gsap.core.Timeline>());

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

    // 진입이 아직 도는 중에 눌리면 **accent 판이 사진을 덮은 채로** 클론이
    // 떠난다 — 상세 히어로에는 판이 없어 착지 순간 오렌지가 사라진다.
    // 그 자리에서 진입을 끝내 두 페이지를 맞춘다
    entrances.current.get(slug)?.progress(1);

    event.preventDefault();
    flipToDetail(frame); // reduced면 클론 없이 통과한다
    router.push(`/projects/${slug}`);
  }

  useGSAP(
    () => {
      // 상세에서 돌아온 클론을 이 목록의 제 행에 착지시킨다(§6.2 역방향).
      // 분기 밖에 둔다 — 도착 처리는 MQ와 무관하고, reduced에서는 애초에
      // 클론이 만들어지지 않아 이 호출이 조용히 지나간다
      // **복귀 여부는 여기서 동기로 굳힌다(P34).** landOnList가 착지를 마치며
      // pendingSlug를 지우므로, 나중에 읽으면 이미 false다
      const returning = isReturning();
      if (root.current) landOnList(root.current);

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

        // **accent 와이프 — 행 진입 연출(2026-08-10, 사용자 선택 "A안").**
        // 사진 자리를 채운 accent 판이 좌 → 우로 빠져나가며 사진을 두고 가고,
        // 기간·제목은 각자의 마스크 안에서 왼쪽에서 밀려들어온다.
        // 세 번 걷어냈던 예전 진입들과 갈리는 지점은 셋이다:
        // ① **프레임 박스를 한 픽셀도 안 건드린다** — 움직이는 건 프레임 안쪽
        //    판과 clip-path뿐이라 복귀 Flip 목적지가 흔들리지 않는다(P34).
        // ② **검은 면적이 0이다** — 빈 자리를 accent가 메운다. 예전 커튼
        //    리빌(②안)은 그 자리를 검정으로 남겨 여기서 죽었다.
        // ③ **clip-path는 기하를 안 건드린다** — 패럴랙스는 오프셋이 스크롤
        //    내내 살아 있어 상세와 영영 어긋났지만(ProjectImage), 이건 열리고
        //    나면 상세와 완전히 같은 상태다.
        // 텍스트 마스크는 줄 단위라 글자를 쪼개지 않는다 — SplitText·
        // fonts.ready는 따라오지 않는다. **focusin도 필요 없다**: 숨기는 수단이
        // opacity가 아니라 부모의 overflow라 자손이 포커스 가능한 채로 남는다.
        // 예전 부채 중 복귀의 progress(1)만 남고 아래 returning 가드가 맡는다.
        // 트리거를 행이 아니라 **프레임**으로 잡고 `top 85%`에서 연다.
        // **이 값은 세틀 줌의 `top 70%`를 그대로 쓰면 안 된다 — 성질이 정반대다.**
        // 줌은 "안 보이는 동안 소모되면 손해"라 늦출수록 이득이었지만, 와이프는
        // 판이 화면에 있는 내내 오렌지로 남으므로 **늦출수록 오렌지가 오래 선다**
        // (70%에서 실측: 사진이 39% 보일 때까지 판이 그대로 = 270px짜리 오렌지
        // 덩어리가 먼저 자리를 잡는다). 85%면 프레임이 135px 올라온 시점에
        // 시작해, 사진이 계속 올라오는 동안 판이 걷혀 두 움직임이 겹친다.
        // 더 당기면(`top bottom`) 판이 화면 밖에서 다 빠져 연출이 안 보인다.
        // §핵심 원칙의 "진입 연출은 top bottom"은 **안 걸려서 화면이 텅 비는
        // 것**을 막는 규칙이라 여기엔 적용되지 않는다: 안 걸리면 판이 치워진
        // 기본 상태로 사진이 그냥 보인다
        rows.forEach((row) => {
          const frame = row.querySelector<HTMLElement>("[data-frame]");
          const photo = frame?.querySelector<HTMLElement>("[data-photo]");
          const wipe = frame?.querySelector<HTMLElement>("[data-wipe]");
          const lines = gsap.utils.toArray<HTMLElement>("[data-line]", row);
          const slug = row.dataset.row;
          if (!frame || !photo || !wipe || !lines.length || !slug) return;

          // 판을 켜는 건 여기다. 마크업은 opacity 0으로 오고(JS가 죽거나
          // reduced면 그대로 남아 사진이 그냥 보인다 — K10), 이 분기에
          // 닿아야만 덮인 상태가 된다. **transform으로 기본값을 주면 안 된다**:
          // GSAP이 기존 transform을 baseline으로 보존해 자기 값과 더해버린다
          // (ProjectImage의 실측 기록). opacity는 그 축과 겹치지 않는다
          gsap.set(wipe, { opacity: 1 });

          // from이 아니라 fromTo — refresh가 트윈을 재렌더하면 그때의 중간값이
          // 종착점으로 굳어 판이 화면 밖까지 못 간다(§핵심 원칙)
          const tl = gsap.timeline({
            scrollTrigger: { trigger: frame, start: "top 85%" },
          });

          tl.fromTo(
            lines,
            { xPercent: -105 },
            {
              xPercent: 0,
              duration: DUR.hero * 0.75,
              ease: EASE.settle,
              stagger: STAGGER.line,
            },
            0,
          );

          // 판과 클립은 같은 이징·같은 시작이되 **클립이 3% 짧다.** 둘이
          // 정확히 같은 속도면 두 모서리가 겹쳐 반올림 한 번에 어두운 실틈이
          // 드러난다 — 사진이 늘 판보다 조금 앞서 열려야 그 틈이 판 뒤에 숨는다.
          // **판의 도착점은 101%가 아니라 100%다.** 101%면 같은 진행률에서
          // 판이 사진보다 프레임 폭의 1%만큼 더 나가, duration을 줄여 만든
          // 앞섬을 그대로 까먹는다(실측 진행 중 최대 9px 틈). 100%면 왼쪽
          // 모서리가 프레임 오른쪽 끝에 정확히 닿아 그때 사진은 이미 다 열려 있다
          tl.fromTo(
            wipe,
            { xPercent: 0 },
            { xPercent: 100, duration: DUR.hero, ease: EASE.settle },
            0.12,
          );
          tl.fromTo(
            photo,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: DUR.hero * 0.97,
              ease: EASE.settle,
            },
            0.12,
          );

          entrances.current.set(slug, tl);

          // 복귀 착지 중에는 목적지가 멈춰 있어야 한다(P34). 프레임 박스는
          // 안 움직여도 판이 덮은 채면 클론을 걷는 순간 오렌지가 사라진다
          if (returning) tl.progress(1);
        });

        // 이 섹션의 다른 연출 축: 위 게이지 레일·호버 밝기,
        // flip-route의 라우트 전환(R4 요건)

        return () => {
          listeners.abort();
          // 타임라인은 matchMedia 컨텍스트가 되돌리지만 Map은 우리 것이다 —
          // 안 비우면 죽은 타임라인 참조가 남아 클릭 가드가 헛돈다
          entrances.current.clear();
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
      {/* --text-scale 0.80 — 헤드라인 상한을 12rem으로 내린 뒤 라벨만 그대로라
          둘의 비율이 2.14 → 1.71로 좁혀졌다(2560에서 헤드라인 192 대 라벨 112).
          0.80이면 89.6px으로 그 비율이 정확히 복원된다. CONTACT 라벨과 **같은
          값이어야 한다**(§13.3 같은 규격). -ml은 em이라 저절로 따라 줄어든다 */}
      {/* 섹션 이름표는 h2다(2026-08-10, SEO) — p였을 때 문서 아웃라인이
          h1에서 프로젝트 제목으로 곧장 건너뛰어 섹션 경계가 안 잡혔다.
          제목 계층만 바꾸고 스타일은 그대로다(preflight가 h2 기본 크기·굵기를
          이미 리셋해 둬서 여기 클래스가 그대로 이긴다) */}
      <h2 className="-ml-[0.084em] font-mono text-display-section font-medium uppercase tracking-normal text-accent [--text-scale:0.80]">
        PROJECT
      </h2>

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
              {/* **기간·제목이 이미지보다 위다(2026-08-09, 사용자 판단).**
                  아래에 매달아 두면 726px 이미지가 화면을 다 먹는 동안 이름이
                  보이지 않는다 — 1440×720에서 행 상단을 화면 top에 맞추면 제목
                  하단이 870px로 **접힘 밖 150px**이었다(실측. 900 높이에서도
                  여백이 31px뿐이라 아슬했다). 위로 올리면 어느 높이에서든 이름과
                  사진이 함께 선다. 이미지 비율(16:9)은 그대로다 — 바꾸면 상세
                  히어로까지 같이 가야 Flip 클론이 안 튄다(ProjectImage).
                  uppercase를 걸지 않는다: 이 문자열은 숫자와 한글('현재')뿐이라
                  대문자 변환이 한 글자도 바꾸지 않는 죽은 선언이었다 */}
              {/* 마스크 래퍼 — 진입이 왼쪽에서 밀려들어오는 통로다.
                  간격(mt-4)은 래퍼가 갖는다: 안쪽에 두면 transform 대상과 같은
                  요소가 되어 마진이 이동에 딸려 다닌다.
                  **opacity로 숨기지 않는 게 핵심이다** — 부모의 overflow가
                  가리므로 안쪽 링크 텍스트가 포커스 가능한 채로 남는다(§접근성).
                  h2에 hover transform을 걸지 않는 이유는 그대로다: 이 마스크가
                  overflow:hidden이라 가로로 밀면 글자가 잘린다. 색만 바꾼다 */}
              <div className="overflow-hidden">
                <p
                  data-line
                  className="font-mono text-meta text-text-muted transition-colors duration-200 group-hover:text-text"
                >
                  {`${project.period.start} – ${project.period.end ?? "현재"}`}
                </p>
              </div>
              <div className="mt-4 overflow-hidden">
                {/* 섹션 라벨이 h2가 됐으므로 개별 항목은 h3다 — 같은 레벨로
                    두면 목록 전체가 섹션과 형제가 되어 계층이 평평해진다.
                    GSAP은 data-line·data-title로 잡아 태그와 무관하다 */}
                <h3
                  data-line
                  data-title
                  className="font-display text-display-item uppercase transition-colors duration-200 group-hover:text-accent"
                >
                  {project.title}
                </h3>
              </div>
              {/* 불투명도는 프레임이 갖는다 — 안쪽 이미지는 오버스캔 박스라
                  호버 트윈과 같은 요소에 겹치면 안 된다.
                  hover에서 완전히 밝아진다: 행 전체가 클릭 타깃인데 제목 색만
                  바뀌면 화면 절반을 차지하는 이미지가 무반응이라 신호가 약했다.
                  transform이 아니라 opacity인 이유는 위와 같다.
                  mt-6 — 제목이 이 사진을 가리키는 관계라 붙여 둔다. 행 사이는
                  mt-32라 세 요소가 한 덩어리로 갈린다 */}
              {/* wipe — 목록만 accent 판을 갖는다. 상세에 주면 걷을 트윈이
                  없어 판이 사진을 영영 덮는다(ProjectImage) */}
              <ProjectImage
                project={project}
                wipe
                className="mt-6 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
