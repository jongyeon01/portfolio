"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type MouseEvent } from "react";
import { gsap, useGSAP, SplitText, ScrollTrigger, ScrollSmoother, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { profile, skills, splitAccent, statement, wipNotice } from "@/data/profile";
import { isReturning } from "@/lib/flip-route";
import { buttonVariants } from "@/components/ui/button";

// ScrambleText가 정착할 문자열과 마크업이 **같은 상수**여야 한다 —
// 갈라 두면 스크램블이 끝난 뒤 다른 문자열로 굳는다
const roleLine = `${profile.nameKo} — ${profile.role}`;

/**
 * role 라벨 양옆 장식 라인 — DrawSVG 전용이라 직접 작성한 SVG다(아이콘은
 * react-icons 규칙의 예외 조항).
 *
 * `non-scaling-stroke`를 붙이면 안 된다: `preserveAspectRatio="none"`이라
 * 스케일이 비균등한데(가로선은 늘 그렇다) 브라우저가 대시 길이를 세로
 * 스케일로 나눠 패턴이 타일링되고 막대가 여러 조각으로 끊긴다(옛 프리로더
 * 진행 라인에서 실측한 함정).
 * `strokeWidth`는 px가 아니라 **사용자 단위**다 — viewBox 높이 1이 렌더
 * 높이 1px(`h-px`)에 대응해 1이 곧 1px이다.
 *
 * CSS 기본은 실선이다. 초기값을 여기서 `gsap.set`으로 감추면 하이드레이션
 * 이전과 GSAP이 아예 안 도는 reduced 분기에서 선이 영영 안 보인다 —
 * 감추는 일은 진입 타임라인의 `fromTo`가 그 안에서만 한다.
 */
function RoleLine({ side }: { side: "left" | "right" }) {
  return (
    <svg
      data-role-line={side}
      className="h-px flex-1 stroke-accent"
      viewBox="0 0 100 1"
      preserveAspectRatio="none"
      aria-hidden
    >
      <line x1="0" y1="0.5" x2="100" y2="0.5" strokeWidth="1" />
    </svg>
  );
}

/**
 * Hero 앵커 버튼의 스크롤(§6.1). href는 마크업에 남겨 JS 없이도 동작하게 두고,
 * 여기서는 가로채서 직접 옮긴다 — ScrollSmoother가 body.style.height를 잡는
 * 순간 **네이티브 해시 앵커가 죽는다**(역방향 Flip에서 실측: 해시가 있어도
 * scrollTop 0). 스무더가 없으면(모바일·reduced) 네이티브 스크롤이 맞다.
 */
function jump(event: MouseEvent<HTMLAnchorElement>, target: string) {
  // 중클릭·modifier는 브라우저에 넘긴다 — 먼저 preventDefault 하면
  // 새 탭 열기가 같은 탭 이동으로 퇴화한다
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();

  const smoother = ScrollSmoother.get();

  if (smoother) {
    smoother.scrollTo(target, true);
    return;
  }

  const el = document.querySelector<HTMLElement>(target);
  const top = (el?.getBoundingClientRect().top ?? 0) + window.scrollY;
  // reduced는 즉시 이동 — CSS의 scroll-behavior:auto는 이 인자를 못 덮는다
  window.scrollTo({
    top,
    behavior: window.matchMedia(MQ.reduced).matches ? "auto" : "smooth",
  });
}

// 문구가 바뀌면 헤드라인을 통째로 갈아끼우는 키
const statementKey = statement.map((line) => line.text).join("|");

// 세 줄 공통 크기 기준(em) — 가장 긴 줄 실측폭.
// 줄마다 거터를 채우면 3자 '개발자'만 모바일에서 2배로 커졌다(2026-11-02)
const statementFitEm = Math.max(...statement.map((line) => line.text.length * line.charWidth));

/**
 * Hero (§6.1) — 풀뷰포트. **타이포그래피 전용은 폐기됐다(2026-08-11)**:
 * 헤드라인이 남긴 우측 여백에 프로필 사진이 선다(xl 이상 absolute, 미만은
 * 헤드라인 위 흐름). 자세한 근거는 사진 마크업의 주석에 있다.
 * 등장은 fonts.ready 직후 스스로 재생한다. 그 전까지는 CSS가 #hero-inner를
 * 숨겨 둔다(globals.css) — 안 그러면 마크업 그대로의 Hero가 보이다가 시작값으로
 * 숨었다 다시 올라온다.
 *
 * **핀·스크럽·관통은 제거했다(2026-08-09).** 예전에는 120vh 동안 핀으로
 * 붙박고 chars가 흩어지며 사라졌는데, 그러면 핀이 끝난 뒤 **투명해진 Hero가
 * 자기 높이(100vh)만큼 지나가는 검은 띠**가 남았다(핀 끝에서 화면이 100%
 * 검정). 그때 함께 사라진 것: `exit` 스크럽, `takeOver`(P30),
 * `refreshPriority`(P27), 그리고 문서 길이 120vh(실측 5038 → 3958).
 *
 * **스크롤 연출은 둘이다(2026-08-10).** ① 깊이 패럴랙스 — 스테이트먼트 묶음만
 * `clamp(1.12)`로 스크롤보다 빨리 빠져나가고 나머지는 speed 1로 남아 그 차이가
 * 깊이가 된다 ② **글자 파편 이탈** — chars가 시차를 두고 위로 흩어진다
 * (`buildScatter`). 역동성은 ②가 담당한다.
 *
 * 그 전에 두 안이 사용자 판단으로 탈락했다. **`scale` 관통(1 → 1.45)**은
 * 검은 띠·가로 넘침 없이 잘 돌았지만 "한 속성이 매끄럽게 변할 뿐"이라
 * 드라마가 없었다 — 원래 관통의 인상은 크기가 아니라 **글자가 조각나는 것**
 * 이었고, 그래서 ②로 갔다. 패럴랙스 단독(①만)도 너무 얌전하다는 판단이었다.
 * 검은 띠가 원리상 재발할 수 없는 이유가 셋: opacity를 안 건드리고, 문서
 * 길이를 안 바꾸고, Hero가 자기 자리를 비우지 않는다. JS는 한 줄도 없다 —
 * ScrollSmoother의 `effects: true`가 마크업의 `data-speed`를 줍는다.
 * 스무더는 `isDesktop`(reduced 배제)에서만 기동하므로 모바일·reduced에서는
 * 이 속성들이 원리상 무동작이라 3분기 처리가 따로 필요 없다.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // 복귀 여부는 동기로 굳힌다(P34) — landOnList가 착지를 마치며
      // pendingSlug를 지우므로 fonts.ready 뒤에 읽으면 이미 false다
      const returning = isReturning();
      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        if (!el) return;

        // **커서 추적 광원은 제거했다(2026-08-09, 사용자 판단).** 커서를 따라오는
        // 주황 번짐이 목록 대표 이미지 위에서 특히 눈에 걸렸다. 여기 있던
        // pointermove → --mx/--my quickTo와 globals.css의 #ambient::after는 한 쌍이라
        // 한쪽만 지우면 그라디언트가 폴백 0(좌상단)에 굳는다.
        // 고정 광원(#ambient 자체 3중 그라디언트)은 그대로 남는다

        // reduced — 마크업이 이미 최종 상태다. 인계도 등록하지 않는다
        if (ctx.conditions?.reduced) return;

        // 마크업에서 id가 사라지면 여기서 멈춘다. `!`로 단언하면 컴파일은
        // 통과하고 null에 트윈이 걸려 Hero가 통째로 죽는다 — 연출만 건너뛰고
        // 페이지는 살려 두는 쪽이 안전하다(진입 인계는 아래에서 해제한다)
        const q = <T extends HTMLElement>(id: string) => el.querySelector<T>(id);
        const inner = q("#hero-inner");
        const headline = q("#hero-headline");
        const roleEl = q("#hero-role");
        // 장식이라 없어도 Hero는 살아야 한다 — 아래 필수 가드에 넣지 않고
        // 진입 타임라인에서 있을 때만 트윈을 얹는다.
        // q()는 HTMLElement로 제약돼 있어 SVG는 따로 잡는다.
        // **하나만 잡는다(2026-08-10 버그 수정).** 예전엔 role 라벨이 화면
        // 가운데 있어 양옆에 선이 하나씩 있었고 여기서 둘을 구조분해해
        // `if (lineL && lineR)`로 걸렀다. 라벨이 상단 바 왼쪽 끝으로 옮겨가며
        // 왼쪽 선이 마크업에서 빠졌는데 **가드는 둘을 요구한 채 남아** 진입
        // 연출이 통째로 실행되지 않았다(실측: line 1개, 인라인 스타일 없음,
        // strokeDasharray none = DrawSVG가 한 번도 안 돎). 선은 CSS 기본값인
        // 실선이라 화면이 안 깨져 눈으로는 안 드러났다
        const roleLineEl = el.querySelector<SVGLineElement>("[data-role-line] line");
        // 프로필 사진 — 장식이라 없어도 Hero는 살아야 한다. 필수 가드에 넣으면
        // 사진을 빼기로 했을 때 진입이 통째로 죽는다(RoleLine에서 겪은 함정)
        const portraitEl = q("#hero-portrait");
        const ctaEl = q("#hero-cta");
        const stackEl = q("#hero-stack");
        // 연출만 건너뛰고 Hero는 드러낸다 — 진입 전 숨김은 CSS가 건다
        if (!inner || !headline || !roleEl || !ctaEl || !stackEl) {
          if (inner) gsap.set(inner, { visibility: "visible" });
          return;
        }

        let split: SplitText | undefined;
        let intro: GSAPTimeline | undefined;
        let scatter: GSAPTimeline | undefined;
        let cancelled = false;

        /**
         * **글자 파편 이탈(2026-08-10, D안)** — 스크롤에 따라 chars가 시차를 두고
         * 위로 흩어진다. 예전 관통의 시그니처 동작 그대로에서 **사라짐을 만들던
         * 둘만 뺐다**: `autoAlpha 0`과 핀. 흩어지는 내내 opacity는 1이다.
         *
         * **`yPercent: -100`이 상한이다 — 검은 화면을 막는 장치다.** 글자가
         * 위로 뜨면 원래 있던 자리가 빈다. 예전 검은 띠와 발생 원리가 같아서,
         * 거리를 글자 높이 1개로 못 박아 **빌 수 있는 구간의 최대치를 한 줄로
         * 제한한다.** 여기를 키우면 그만큼 빈 띠가 길어진다 — 값을 올릴 때는
         * 반드시 빈 띠를 다시 측정한다.
         *
         * 아래(양수)나 옆으로는 흩지 않는다. 아래로 가면 바로 밑 CTA를
         * 덮고, 옆으로 가면 좌우 거터를 넘는다. **위로만** 가면 헤드라인이
         * 어차피 나가는 방향이라 이탈과 겹쳐 읽힌다.
         *
         * `rotate`는 거리를 안 늘리면서 파편 인상만 더한다 — 제자리 회전이라
         * 빈 구간에 기여하지 않는다.
         *
         * **진입이 끝난 뒤에만 만든다(P30).** 진입이 같은 chars의 `yPercent`를
         * 쓰기 때문에, 진행 중에 걸면 날아가는 글자의 중간값이 스크럽의
         * 시작값으로 굳는다. `to`가 아니라 `fromTo`인 것도 같은 이유다 —
         * `ScrollTrigger.refresh()`가 재렌더해도 시작값이 안 흔들린다.
         * 멱등이어야 한다: 정상 완료·복귀 즉시 종료·`takeOver` 세 경로가
         * 모두 여기를 지난다.
         */
        function buildScatter() {
          if (cancelled || !split || scatter || !ctx.conditions?.isDesktop) return;
          scatter = gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: "top top",
                // 헤드라인이 화면 위로 사라지는 지점에서 끝낸다. #hero의
                // bottom top으로 끝내면 절반이 안 보이는 곳에서 소모된다
                endTrigger: headline,
                end: "bottom top",
                scrub: true,
              },
            })
            .fromTo(
              split.chars,
              { yPercent: 0, rotate: 0 },
              {
                yPercent: -100,
                rotate: "random(-10, 10)",
                ease: "none", // 스크럽은 스크롤바가 이징이다
                stagger: { amount: STAGGER.scatter, from: "random" },
              },
            );
        }

        /**
         * 진입이 끝나면 줄 마스크의 클립을 푼다.
         *
         * **핀·스크럽·관통은 제거했다(2026-08-09, 사용자 선택 3안).** 예전에는
         * Hero를 120vh 동안 핀으로 붙박고 그 사이 chars가 흩어지며 `autoAlpha 0`
         * 으로 사라졌다. 그러면 핀이 끝난 뒤 **투명해진 Hero가 자기 높이(100vh)
         * 만큼 스크롤되어 나가는 검은 띠**가 남았다(핀 끝에서는 화면이 100%
         * 검정). 리사이즈로 그 자리에 놓이면 "검은 화면"으로 보였고 평소
         * 스크롤에서도 지나가는 구간이었다. 지금 Hero는 **글자를 단 채 그냥
         * 스크롤되어 나가는 일반 섹션**이라 빌 자리가 원리상 없다.
         *
         * 함께 사라진 것: `exit` 스크럽 타임라인, 핀, `takeOver`(진입 중 스크롤
         * 유입을 스크럽에 인계하던 P30 장치 — 인계받을 스크럽이 없다),
         * `#work`의 `-100dvh` 마진(상쇄할 핀 스페이서가 없다), 문서 길이 120vh.
         *
         * 마스크 해제는 남는다. 마스크 박스는 line box라 글자보다 낮아서
         * accent 글로우가 그 직사각형에 잘리기 때문이다(실측) — 진입이 끝나면
         * 풀어야 한다. 정상 완료와 복귀 즉시 종료(progress(1) + 직접 호출)
         * 두 경로가 다 지나므로 멱등이어야 한다.
         * split.revert()가 래퍼째 걷어내므로 되돌릴 필요는 없다.
         */
        function releaseMasks() {
          if (cancelled || !split) return;
          gsap.set(split.masks, { overflow: "visible" });
          // 파편 스크럽은 마스크가 풀린 뒤라야 한다 — clip이 살아 있으면
          // 위로 뜬 글자가 line box에 잘린다
          buildScatter();
        }

        /**
         * 진입 도중 스크롤이 들어오면 진입을 즉시 끝내고 스크럽에 넘긴다(P30).
         * 안 그러면 그동안 쌓인 스크롤 진행률이 스크럽 생성 순간 한 프레임에
         * 반영돼 글자가 튄다.
         *
         * `progress(1)`은 `onComplete`를 부르지 않으므로(복귀 경로와 같은
         * 함정) `releaseMasks()`를 직접 잇는다 — 그 안에서 멱등하게
         * 스크럽까지 만들어진다.
         */
        function takeOver() {
          if (cancelled || !intro || intro.progress() === 1) return;
          intro.progress(1);
          releaseMasks();
        }

        // 웹폰트가 정착한 뒤에 쪼갠다 — 폴백 폰트로 재면 줄바꿈이 어긋난다(K6)
        document.fonts.ready.then(() => {
          if (cancelled) return;

          split = SplitText.create(headline, { type: "lines,chars", mask: "lines" });

          // 마스크 박스는 line box(= font-size × 0.85)라 **글자보다 낮다**.
          // 그래서 진입 내내 글리프 윗부분이 잘린 채 서 있다가, buildExit이
          // overflow를 풀면 그제야 튀어나온다(사용자 제보).
          // canvas 실측(1440): font 139.06 / line box 118.20 / 잉크 top −6.1px
          // = 글자 크기의 4.4%. 클립 박스를 **위로만** 넓혀 여유를 준다 —
          // 아래 경계는 그대로라 chars가 아래에서 올라오는 마스킹은 살아 있고,
          // 음수 마진이 넓힌 만큼 되돌려 레이아웃은 그대로다.
          // em은 h1이 아니라 **줄**의 크기를 따라야 하는데 마스크는 h1의
          // font-size를 물려받는다 — lg 미만(--text-scale 0.85) 분기에서는
          // 줄이 h1보다 1.4배 커서 0.08em으로는 모자랐다(500px 실측 여유 0.6px,
          // 반올림 한 번에 잘릴 값). 최악 조합(공백 낀 2번째 줄, 잉크 0.069em)에
          // 1.4배를 곱한 0.096em이 하한이라 0.12em으로 올린다
          gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em" });

          // SplitText가 줄을 래핑해 헤드라인 높이가 바뀔 수 있으므로 좌표를
          // 다시 잡는다. 같은 프레임에 부르면 레이아웃이 아직 반영되지 않아
          // 같은 값이 나온다. 데스크톱은 Contact의 ResizeObserver가 우연히
          // 겸했지만 터치 분기엔 그게 없어 목록 게이지가 100%로 굳었다(실측)
          requestAnimationFrame(() => ScrollTrigger.refresh());

          intro = gsap
            .timeline({ paused: true, onComplete: releaseMasks })
            .from(split.chars, {
              yPercent: 110,
              duration: DUR.hero,
              ease: EASE.settle,
              stagger: STAGGER.char,
            })
            .to(
              roleEl,
              {
                scrambleText: { text: roleLine, chars: "XO01" },
                duration: DUR.hero,
                ease: "none",
              },
              "<",
            )
            // CTA → STACK 순으로 헤드라인 시차가 끝나갈 무렵 들어온다.
            // 같이 들어오면 디스플레이와 경쟁한다.
            // from이 아니라 fromTo인 이유: from은 현재값을 목적지로 기록해
            // 앞선 트윈이 남긴 상태 위에 붙으면 조용히 0→0이 된다(실측)
            // 사진은 이 묶음의 **맨 앞**이다 — 헤드라인 시차가 끝나갈 무렵
            // 얼굴이 먼저 들어오고 CTA·STACK이 뒤따른다. 별도 트윈으로 빼면
            // duration·ease가 갈라져 한 흐름으로 안 읽힌다(§핵심 원칙)
            .fromTo(
              portraitEl ? [portraitEl, ctaEl, stackEl] : [ctaEl, stackEl],
              { autoAlpha: 0, y: 16 },
              {
                autoAlpha: 1,
                y: 0,
                duration: DUR.base,
                ease: EASE.settle,
                stagger: STAGGER.row,
              },
              `-=${DUR.base}`,
            );

          // 장식 라인은 role 스크램블과 같은 시점(0)에 **이름 쪽에서 바깥으로**
          // 그어진다(0% → 100%). 체이닝 밖에 두는 건 조건부라서다 — 절대 위치
          // 0을 주면 "<"와 같은 자리에 붙는다.
          // 라벨이 상단 바 왼쪽 끝에 있어 선은 오른쪽 하나뿐이다. 그래서
          // 이름에서 PORTFOLIO 쪽으로 뻗어 나가는 한 방향 동작이다.
          // set이 아니라 fromTo인 이유는 RoleLine 주석 참조 — 초기값이 트윈
          // 안에만 있어야 GSAP이 안 도는 분기에서 선이 남는다
          if (roleLineEl) {
            intro.fromTo(
              roleLineEl,
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%", duration: DUR.hero, ease: EASE.settle },
              0,
            );
          }

          // 시작값이 박힌 뒤에 드러낸다 — 먼저 풀면 Hero가 한 번 번쩍인다
          gsap.set(inner, { visibility: "visible" });
          // 상세에서 돌아온 길이면 재생 없이 끝낸다 — 이미 본 진입이다
          if (returning) {
            intro.progress(1);
            releaseMasks();
          } else {
            intro.play();
          }
          // 진입 중 스크롤 유입 대비(P30). once라 정상 경로에서는 진입이
          // 끝난 뒤 첫 스크롤에 소비되고 가드에 걸려 아무 일도 안 한다
          window.addEventListener("scroll", takeOver, { once: true, passive: true });
        });

        return () => {
          cancelled = true;
          intro?.kill();
          window.removeEventListener("scroll", takeOver);
          // 타임라인을 죽여도 ScrollTrigger는 따로 남는다 — 둘 다 걷어야 한다.
          // 이 타임라인은 fonts.ready의 .then() 안에서 만들어져 useGSAP
          // 컨텍스트가 수집하지 못한다(동기 실행 중에만 수집한다)
          scatter?.scrollTrigger?.kill();
          scatter?.kill();
          split?.revert();
        };
      });

      return () => mm.revert();
    },
    // statementKey가 바뀌면 연출을 되돌리고 새 헤드라인에 다시 건다.
    // SplitText가 줄 span을 마스크 래퍼 안으로 옮겨 React가 그 span을
    // 지우려다 removeChild로 터졌다(dev에서 문구 수정 시 실측) —
    // 아래 key로 #hero-headline째 교체하고, 연출은 여기서 다시 만든다
    { scope: root, dependencies: [statementKey], revertOnUpdate: true },
  );

  return (
    <section id="hero" ref={root} className="min-h-dvh">
      {/* 관통에서 scale·opacity가 걸리는 대상. 핀은 바깥 section이 받는다 —
          핀과 스케일이 같은 요소에 겹치면 transform이 서로를 덮어쓴다 */}
      {/* 남는 세로는 my-auto가 묶음 바깥으로 몬다 — 헤드라인 아래
          CTA는 묶음 안 gap-16(64px)으로 떨어진다.
          SCROLL 힌트는 두지 않는다: 바로 위 CTA 두 개와 역할이 겹치고(둘 다
          "아래로 가라"), 힌트가 차지하던 세로가 1280×720의 예산을 잡아먹었다 */}
      <div id="hero-inner" className="mx-auto flex min-h-dvh max-w-content flex-col px-gutter py-10">
        {/* 상단 헤어라인 — 이름·역할이 왼쪽에 서고 선이 남는 폭을 채운다.
            중앙 배지였던 것을 화면 맨 위로 올렸다: 좌측 축으로 통일하면서
            비어 있던 상단 모서리를 정보로 채운다(레퍼런스 상단 바와 같은 역할).
            진입에서 ScrambleText가 이 문자열로 정착하므로 텍스트를 **직접 담는
            요소**가 #hero-role이어야 한다(래퍼에 id를 옮기면 스크램블이 선까지
            통째로 갈아치운다). 텍스트에 shrink-0을 줘 선이 먼저 양보한다 */}
        {/* **상단 헤어라인에는 data-speed를 걸지 않는다(2026-08-10, 실측).**
            제약은 speed가 아니라 **활주로**다: top이 40이라 스크롤 60이면
            화면 위로 사라져, 이펙트가 쓸 수 있는 구간이 60px뿐이다.
            1.15를 걸었더니 총 이동이 7.5px에 그쳤고(스크롤 200에서 이미 고정)
            이 레포 기준으로 눈에 안 잡히는 크기다. 활주로가 짧아 speed를
            올려도 해결되지 않는다 — 3.0쯤 주면 거리는 생기지만 상단 바가
            튕겨나가는 글리치로 읽힌다. 패럴랙스는 아래 두 층이 맡는다 */}
        <div className="flex items-center gap-4">
          <p id="hero-role" className="shrink-0 font-mono text-meta uppercase text-accent">
            {roleLine}
          </p>
          <RoleLine side="right" />
          {/* 우측 끝 표식 — 선이 전폭을 잡고 이 라벨이 오른쪽 모서리를 마감한다.
              이메일을 두었다가 뺐다: 연락처는 Contact가 목적지라 상단에 또 두면
              같은 행동을 두 곳에서 부르고, 첫 화면 맨 위에는 "이게 무엇인지"가
              맞다. 링크가 아니라 문구라 hover·active 상태도 두지 않는다.
              색은 왼쪽 이름표와 같은 accent 원색이다 — 헤어라인 하나로 이어진
              한 줄이라 양 끝이 같은 색이어야 한 덩어리로 읽힌다.
              sm 미만에서는 숨긴다 — 375에서 이름·역할과 나란히 서면 선이
              사라지고 두 문자열이 맞붙는다 */}
          <p className="hidden shrink-0 font-mono text-meta uppercase text-accent sm:block">PORTFOLIO</p>
        </div>

        {/* 스테이트먼트 묶음 — 남는 세로는 my-auto가 이 묶음 바깥으로 몬다.
            간격은 40 → 64px로 넓혔다(간격은 여유롭게, 여백은 줄인다) */}
        {/* 깊이 패럴랙스 — **움직이는 층은 이 묶음 하나뿐이다.** 주역(전경)이
            스크롤보다 빨리 빠져나가고 나머지(헤어라인·STACK)는 speed 1로 남아
            그 차이가 곧 깊이다. 총 이동 83px(= 이 묶음이 다 나가는 스크롤
            692 × 0.12).

            **부호를 반대로 잡으면 안 된다(2026-08-10 실측).** 처음엔 이 층을
            0.92로 붙잡고 아래 STACK을 1.2로 밀어 3층을 만들었는데, 위층이
            내려오고 아래층이 올라와 **서로를 향해 달렸다** — STACK이 CTA
            버튼 위에 포개진 채 렌더됐다(스크린샷 확인).
            ScrollSmoother.js:451을 풀면 y = (1 − ratio) × scroll이라 두 층의
            간격 변화는 (rA − rB) × scroll이다. 정지 간격이 CTA↔STACK 75px
            뿐이라 0.28의 차이는 스크롤 268에서 그 간격을 다 먹는다.
            지금처럼 **위층만 빠르게** 두면 간격이 벌어지기만 해 충돌이 원리상
            불가능하다. 층을 다시 늘린다면 이 부호를 먼저 확인한다.

            clamp()도 **필수다**: progressOffset이 기본 0.5라 요소가 화면
            중앙일 때만 제자리인데(ScrollSmoother.js:386), Hero는 스크롤 0에서
            이미 화면을 채우고 있어 그 조건을 못 맞춘다 — 맨 speed를 주면 첫
            화면부터 어긋난 채 렌더된다. clamp는 화면 위로 시작하는 요소의
            start를 0으로 잘라 progressOffset을 0으로 만든다.
            실측: 스크롤 0에서 y 정확히 0, 그 뒤에만 갈라진다(대조군으로 확인).

            컨테이너 자신에는 y 트윈이 없다 — 진입은 자식(chars의 yPercent,
            sub·cta의 y)에만 걸려 이펙트의 y 쓰기와 층이 다르다 */}
        <div className="my-auto flex flex-col" data-speed="clamp(1.12)">
          {/* 헤드라인 묶음 — 서브 문구는 2026-10-25 제거(사용자 요청).
              1920 이상에서만 2열 그리드(사진 | 헤드라인 / 빈칸 | CTA)가 된다.
              사진은 헤드라인과 같은 1행이라 **헤드라인 기준 세로 중앙**에 선다
              (2026-11-02 사용자 요청 — flex일 땐 헤드라인+CTA 묶음 기준이었다).
              CTA는 2행이라 헤드라인 바로 밑, 같은 x(2026-11-01 사용자 요청) */}
          <div className="flex flex-col min-[1920px]:grid min-[1920px]:grid-cols-[360px_minmax(0,1fr)] min-[1920px]:items-center min-[1920px]:gap-x-20 min-[1920px]:gap-y-16">
            {/* 프로필 — **헤드라인 왼쪽, 흐름 안**(2026-11-01, 사용자 요청).
                예전엔 헤드라인 오른쪽 여백에 absolute로 얹었는데, 문구가 바뀐 뒤
                2번째 줄이 사진의 얼굴을 덮었다(2026-10-29 실측: 1280×800 +165,
                1440×900 +184, 1536×864 +49, 1600×900 +35px). 왼쪽 흐름 배치면
                헤드라인이 사진 뒤에서 시작해 겹침이 원리상 없다.
                **1920 이상만 렌더한다(`min-[1920px]:` — 브레이크포인트 규칙의
                유일한 예외, 사용자 선택).** 헤드라인이 사진 폭만큼 오른쪽으로
                밀리는데, 그 아래 화면은 줄 폭이 화면 폭으로 정해져 오른쪽 끝을
                넘는다(1440 추산 필요 ~950 대 남는 ~890px). 1920 이상은 크기를
                세로 상한 `min(12rem, 21vh)`이 정해 폭에 여유가 있다.
                **흐름 안이어도 되는 이유**: 예전 "absolute여야 한다"의 근거 둘
                (폭 역산 넘침, 1280×720 세로 예산)은 1920 미만 이야기다. 1920
                이상은 사진(최대 360×463)이 텍스트 열(헤드라인 468 + 64 + CTA 48)보다
                낮아 묶음 높이가 그대로다.
                **래퍼가 크기를, 안쪽 img가 진입 트윈을 맡는다**(STACK 래퍼와
                같은 이유 — 한 요소에 겹치면 GSAP의 y와 다툰다). data-speed는
                주지 않는다 — 부모 묶음의 1.12를 함께 탄다. 폭 28%·최대 360px
                (원본 413px 아래라 업스케일 없음)는 예전 값을 그대로 쓴다.
                **문구를 바꾸면 줄 우측 끝과 콘텐츠 우측을 다시 잰다** */}
            <div className="hidden shrink-0 min-[1920px]:col-start-1 min-[1920px]:row-start-1 min-[1920px]:block">
              <Image
                id="hero-portrait"
                src="/profile.webp"
                alt={profile.nameKo}
                width={413}
                height={531}
                unoptimized
                // **이 사진이 LCP 요소다(2026-08-11 실측: 84ms, size 132412).**
                // 기본값이 `loading="lazy"`라 그냥 두면 LCP 요소가 lazy로
                // 로드된다 — localhost는 페치가 2ms라 안 드러나지만 실제
                // 네트워크에서는 IntersectionObserver가 뷰포트를 판정한 뒤,
                // 즉 레이아웃이 확정된 뒤에야 요청이 나간다.
                //
                // **`priority`를 쓰면 안 된다 — Next 16에서 deprecated이고
                // 조용히 무시된다.** 실제로 붙여 보고 빌드했더니 경고 한 줄
                // 없이 `loading="lazy"`·`fetchpriority` 없음·preload 목록에도
                // 이 파일이 없었다(실측). 문서가 권하는 대체가 이 둘이다
                // (`preload`는 이 둘 중 하나라도 쓰면 무시되므로 함께 걸지 않는다).
                //
                // §9의 "priority는 상세 히어로에만" 원칙은 **LCP가 Hero
                // 타이포였을 때** 대역폭 경합을 막으려던 것이다 — 지금은 이
                // 사진이 LCP 자신이라 다툴 상대가 없다
                loading="eager"
                fetchPriority="high"
                className="w-full"
              />
            </div>

            {/* 텍스트 열 — 헤드라인과 CTA. gap-16(64px)은 예전 바깥 묶음 간격과 같아
                1920 미만(사진 숨김)은 화면이 그대로다. min-w-0은 flex 아이템이
                줄 폭을 고집해 넘치지 않게 하는 안전장치. 1920 이상은 `contents`로
                풀려 헤드라인·CTA가 바깥 그리드 칸에 직접 앉는다 */}
            <div className="flex min-w-0 flex-col gap-16 min-[1920px]:contents">
              {/* 세 줄은 **같은 크기**다(2026-11-02) — 가장 긴 줄의 실측폭
                  (글자 수 × charWidth, statementFitEm)으로 역산해 그 줄만 거터를
                  채운다. 예전엔 줄마다 따로 역산해 **같은 폭**으로 세웠는데,
                  3자인 '개발자'가 375에서 2배(112 대 55px)로 커져 불균형했다.
                  데스크톱은 세로 상한이 세 줄을 같은 크기로 눌러 안 드러났다.
                  --text-scale은 globals.css의 clamp 티어와 **같은 손잡이**다 —
                  계산식만 다르다(여기는 거터 채움 비율로 분자에 곱해진다).
                  폭에 따라 갈리는 건 **세로 예산** 때문이다: 한글 3줄은 라틴보다
                  훨씬 높아, 1440×900에서 0.85면 헤드라인이 525px가 되어 role 라벨과
                  힌트를 깔고 앉았다(실측 겹침). 좁은 화면은 3줄이 작아 세로가
                  남으므로 0.85 그대로다.
                  **세로를 지키는 것은 이제 이 값이 아니라 globals.css의 21vh
                  상한이다(2026-08-10 재실측).** 1280×720에서 세 줄이 전부 상한
                  151.2px(=21vh)에 걸려 scale 값과 무관해진다 — heroH 720 = vh 720,
                  바닥 여유 40px, CTA↔STACK 33.4px으로 겹침이 없다. scale이 실제로
                  크기를 정하는 건 세로가 넉넉한 화면의 2번째 줄뿐이다
                  (1440×900에서 187.87px < 상한 189px).
                  예전 주석의 "0.48은 예산을 0으로 만들어 0.44라야 남는다"는 role
                  라벨이 상단 바로 빠지기 전(e4b8c3c) 기준이라 폐기한다.
                  accent 줄은 그라디언트가 아니라 포인트 컬러 단색이다(§13.8).
                  예전 램프는 accent보다 밝은 색을 양 끝에 둬 흰 줄보다 튀었고,
                  그 그라디언트를 글자로 오려내던 background-clip:text가
                  P32(윗면 잘림)의 원인이었다 — 단색은 color로 칠해져 그 경로를
                  아예 타지 않는다. 글로우만 globals.css가 따로 얹는다.
                  accent는 정확히 한 줄에만 걸린다(§13.8) */}
              {/* **페이지의 진짜 제목은 여기 있다(2026-08-10, SEO).** 화면의
                  헤드라인은 브랜드 스테이트먼트라 이름도 직함도 없고, 게다가
                  줄이 각각 block span이라 크롤러가 읽는 텍스트가 공백 없이
                  "움직임으로구조를 말하는인터페이스"로 붙어 나왔다(빌드 HTML 실측).
                  줄 사이에 공백 텍스트 노드를 끼우는 수선은 두 가지 이유로 버렸다:
                  SplitText가 이 요소 전체에 `type:"lines,chars"`로 걸려 있어 노드를
                  늘리는 게 위험하고, 고쳐 봐야 **이름이 없다는 문제는 그대로**다.
                  사람 이름이 채용 담당자의 주 검색 경로다.
                  시각 헤드라인은 아래 div로 내렸다 — SplitText·진입·스크럽이 전부
                  `#hero-headline` **id**로 잡으므로 태그가 바뀌어도 무관하다 */}
              <h1 className="sr-only">{profile.nameKo} — 프로덕트 엔지니어 포트폴리오</h1>
              {/* 1920↑ 0.7 — 사진 열을 안 빼 긴 줄이 감겼다. ! 필수: 임의 px 미디어가 lg보다 앞에 컴파일돼 진다 */}
              <div
                key={statementKey}
                id="hero-headline"
                className="font-display-kr text-display-hero font-normal [--text-scale:0.85] lg:[--text-scale:0.75] min-[1920px]:[--text-scale:0.7]! min-[1920px]:col-start-2 min-[1920px]:row-start-1"
              >
                {statement.map((line, i) => (
                  <span
                    key={line.text}
                    style={
                      {
                        "--fit-ch": statementFitEm,
                        "--display-char-width": 1,
                      } as CSSProperties
                    }
                    className={`-ml-[0.05em] block text-fit-display ${
                      // 잉크 기준 트림 — 바깥 두 모서리만 깎는다. line-height 0.85의
                      // line box와 실제 잉크가 어긋나 있어(canvas 실측: 위로 0.019em
                      // 넘치고, 아래로는 디센더가 없는 한글이라 0.137em이 빈 공간)
                      // 레이아웃 gap이 8px여도 눈에는 위 2.2px / 아래 25px로 보였다.
                      // 행간을 키우는 건 해법이 아니다 — half-leading이 위아래에
                      // 똑같이 붙어 두 gap이 나란히 커질 뿐 차이는 그대로다(실측 22.8px).
                      // em은 **그 줄의** font-size 기준이라 줄마다 크기가 다른
                      // .text-fit-display에 직접 걸어야 맞는다(h1은 크기가 다르다).
                      // 줄 사이는 건드리지 않는다 — 그 밀착이 디스플레이 인상이다
                      i === 0 ? "mt-[0.019em]" : ""
                    } ${
                      // 0.137em이 아니라 0.13em — 진입 중 마스크가 overflow:clip일 때
                      // 딱 잉크 경계까지 깎으면 서브픽셀에 마지막 줄 밑동이 스친다
                      i === statement.length - 1 ? "mb-[-0.13em]" : ""
                    }`}
                  >
                    {/* accent 단어만 색 — SplitText는 중첩 span을 보존한다 */}
                    {(() => {
                      const [head, word, tail] = splitAccent(line);
                      return (
                        <>
                          {head}
                          <span className="text-accent">{word}</span>
                          {tail}
                        </>
                      );
                    })()}
                  </span>
                ))}
              </div>

              {/* 두 목적지로 바로 가는 앵커(§13.9). href를 그대로 남겨 JS가 죽어도
                  동작하고, jump()가 스무더 유무에 따라 가로챈다.
                  <a>라서 Button 컴포넌트가 아니라 buttonVariants()를 className에
                  건다(shadcn 링크 규약) — 규격·상태는 전부 그쪽이 갖는다.
                  accent는 한 자리만 쓴다: PROJECT가 틴트, CONTACT는 헤어라인(§13.8) */}
              {/* 진입에서 사진·STACK과 같은 fromTo에 묶인다 — 안 묶으면 이 묶음만
                  마크업 그대로라 커튼이 걷히는 순간 버튼이 먼저 떠 있다 */}
              <div id="hero-cta" className="flex flex-wrap gap-4 min-[1920px]:col-start-2 min-[1920px]:row-start-2">
                <a href="#work" onClick={(event) => jump(event, "#work")} className={buttonVariants()}>
                  PROJECT
                </a>
                <a
                  href="#contact"
                  onClick={(event) => jump(event, "#contact")}
                  className={buttonVariants({ variant: "outline" })}
                >
                  CONTACT
                </a>
                {/* 보완 중 안내 — #hero-cta 안이라 진입 트윈을 함께 탄다 */}
                {wipNotice && (
                  <p className="self-center text-pretty break-keep text-meta tracking-normal text-accent">
                    {wipNotice}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 메타 — 비어 있던 아래쪽 모서리를 정보로 채운다. 새로 지어낸
            문구가 아니라 profile의 skills(주 기술스택 — 프로젝트 stack과
            별개, 2026-11-04 분리)다. STACK 라벨을 붙이는 이유: 이름만 늘어놓으면 무엇의 목록인지
            읽는 사람이 추측해야 한다 */}
        {/* STACK도 위 묶음과 **같은 1.12**다(2026-08-10, 사용자 요청).
            값이 같다는 게 핵심이다: 두 층의 간격 변화는 (rA − rB) × scroll이라
            **같은 값이면 0**이고, CTA↔STACK 75px가 스크롤 내내 그대로 유지된다.
            예전에 1.2 대 0.92로 갈랐을 때 스크롤 268에서 포개졌던 것과 다른
            경우다 — 위험한 건 speed를 주는 것 자체가 아니라 **부호가 갈리는
            것**이었다. 값을 서로 다르게 바꾸려면 그 간격부터 다시 잰다.

            **래퍼가 필요하다**: data-speed를 #hero-stack에 직접 걸면 진입
            타임라인의 fromTo({y:16} → {y:0})와 이펙트가 같은 y를 다툰다
            (ScrollSmoother.js:451이 매 업데이트마다 y를 덮어쓴다). 래퍼가
            스크롤 오프셋을, 안쪽이 진입 오프셋을 맡으면 겹치지 않는다.
            flex-col의 자식이라 래퍼는 레이아웃에 투명하다.

            **`mt-10`은 xl 미만 전용 하한이다(2026-08-10, 사용자 제보).** 간격은
            원래 `my-auto`가 남는 세로를 이 묶음 바깥으로 몰아서 생기는데, 사진이
            흐름에 들어오면서 그 남는 세로가 말라 STACK이 CTA에 붙었다(실측
            375×667 **0px**, 768×1024 37px — sub↔CTA 64px보다 좁아 한 덩어리로
            읽혔다). auto 마진은 음수가 없어 세로가 포화되면 그대로 0이 된다.
            xl 이상은 사진이 흐름 밖이라 이 고갈이 없어 `mt-0`으로 되돌린다 —
            데스크톱에 걸면 auto 잔여 위에 40px이 더 얹혀 하단만 벌어진다 */}
        <div className="mt-10 xl:mt-0" data-speed="clamp(1.12)">
          <div id="hero-stack" className="flex flex-wrap items-baseline gap-x-6 gap-y-2 font-mono text-meta uppercase">
            <span className="shrink-0 text-text-muted/70">STACK</span>
            {/* 전폭 분산(justify-between)을 시도했다가 되돌렸다 — 4개가 화면 끝까지
              밀려 한 목록이 아니라 서로 무관한 항목처럼 읽혔다. 같은 종류의
              나열은 붙여 두는 편이 맞다 */}
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-text-muted">
              {skills.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
