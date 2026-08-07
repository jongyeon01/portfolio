import { gsap, Flip, ScrollSmoother, DUR, EASE, MQ } from "@/lib/gsap";

/**
 * Flip 라우트 전환 (§6.2 — R4의 Flip 요건을 충족하는 유일한 지점).
 *
 * 라우트가 바뀌면 원본 DOM이 사라져 Flip.getState() 결과를 그대로 넘길 수 없다.
 * fixed 클론을 매개로 두 페이지를 잇는다. 클론은 #smooth-wrapper 바깥(body)에
 * 둔다 — 안에 두면 #smooth-content의 transform이 fixed 기준계를 뺏는다(§5.2 함정 1).
 */

// 클론은 React 밖에 살아 언마운트로 사라지지 않는다 — id로 찾아 걷는다
const CLONE_ID = "flip-clone";

// 강제 제거 예약은 하나만 살려 둔다. 이전 전환의 타이머가 남아 있으면
// 3초 안에 다시 눌렀을 때 비행 중인 새 클론을 걷어 화면에서 팝한다
let failsafe: GSAPTween | undefined;

// 비행 중 표식. 상세 히어로는 같은 src라 캐시에서 **즉시 최종 자리에** 그려지므로,
// 감추지 않으면 클론이 날아오는 DUR.hero 동안 같은 이미지가 두 장 겹친다
// (실측 1440×900: 클론 top 389 / 목적지 top 126 — 263px 어긋난 채 동시에 보였다).
// 감추는 일은 globals.css가 하고 여기서는 표식만 켠다
const FLIPPING = "flipping";

// 역방향(상세 → 목록)의 목적지. 목록 프레임은 `main > [data-frame]`이 아니라
// ul 안쪽 깊이 있어 globals.css의 선택자에 걸리지 않는다 — 인라인으로 감춘다
let hiddenTarget: HTMLElement | undefined;

// 역방향에서 되돌아갈 행. 라우트가 바뀌어도 이 모듈은 살아 있어 신호가 된다.
// 목록이 마운트되면 landOnList가 이어받는다
let pendingSlug: string | undefined;

// 착지 진행 중 표식. React 19 Strict Mode는 이펙트를 두 번 돌리므로
// landOnList도 두 번 불린다 — 두 번째가 같은 클론에 트윈을 겹치면 안 된다
let landing = false;

// 떠날 때의 목록 스크롤. 복귀에서 이 값을 그대로 되돌린다 —
// 없으면(상세로 직접 진입) landOnList가 휴리스틱으로 자리를 잡는다
let returnScroll: number | undefined;

// 착지 동안 걸어 둔 refresh 리스너. 등록돼 있다는 표식도 겸한다
let resnap: (() => void) | undefined;

/**
 * 상세에서 목록으로 돌아오는 중인가. 프리로더가 커튼을 건너뛰고 Hero가 진입을
 * 즉시 끝내는 판단에 쓴다 — 이미 본 사람에게 커튼을 다시 칠 이유가 없고,
 * 그 2.7초 동안 클론이 목적지를 못 찾고 떠 있게 된다(실측)
 */
export function isReturning() {
  return pendingSlug !== undefined;
}

function removeClone() {
  document.getElementById(CLONE_ID)?.remove();
  // 성공 경로(onComplete)와 강제 제거(failsafe)가 모두 이 함수를 지난다 —
  // 표식 해제를 여기 두어야 트윈이 죽어도 히어로가 영영 숨지 않는다
  delete document.documentElement.dataset[FLIPPING];
  // 역방향 목적지 복구도 같은 한 곳에서 — 트윈이 죽어도 행이 영영 숨지 않는다
  if (hiddenTarget) {
    hiddenTarget.style.visibility = "";
    hiddenTarget = undefined;
  }
  // 스크롤 붙잡기도 여기서 푼다. 페일세이프도 이 함수를 지나므로 트윈이
  // 죽어도 사용자의 스크롤이 영영 제자리로 되돌려지는 일이 없다
  resnap = undefined;
}

/**
 * 프레임의 fixed 클론을 만든다(좌표는 호출자가 준다).
 * 오버스캔 박스의 인라인 style에는 ScrollSmoother가 패럴랙스로 건 transform이
 * 복사돼 있다. 지우지 않으면 프레임 좌표 위에 그 이동량이 한 번 더 얹힌다.
 * (안쪽 이미지의 인라인 style은 next/image의 fill 배치라 건드리면 안 된다)
 */
function makeClone(frame: HTMLElement) {
  const clone = frame.cloneNode(true) as HTMLElement;
  clone.id = CLONE_ID;
  clone.removeAttribute("style");
  const overscan = clone.querySelector("[data-speed]");
  overscan?.removeAttribute("style");
  overscan?.removeAttribute("data-speed");
  return clone;
}

/**
 * 대표 이미지 프레임을 상세 히어로 자리로 띄워 보낸다.
 * 이미지가 아니라 프레임을 옮기는 이유: 패럴랙스 여유분 때문에 이미지 rect는
 * 프레임보다 크고, 크롭까지 같이 가야 착지 순간에 튀지 않는다(ProjectImage).
 * reduced에서는 아무것도 하지 않는다 — 클론 없이 즉시 이동한다(§6.2).
 */
export function flipToDetail(frame: HTMLElement) {
  if (window.matchMedia(MQ.reduced).matches) return;

  const section = frame.closest("section");
  if (!section) return;

  // 전환 중 재클릭 방어 — 이전 클론과 그 강제 제거 예약을 함께 걷는다
  failsafe?.kill();
  removeClone();

  // 목적지 — 상세 히어로도 같은 px-gutter 컨테이너 안의 aspect-video w-full이라
  // 콘텐츠 폭은 그대로고 상단만 py-section 자리로 간다. 토큰을 다시 파싱하지 않고
  // 지금 화면의 섹션에서 실측한다(두 페이지가 같은 토큰을 쓴다)
  const box = section.getBoundingClientRect();
  const style = getComputedStyle(section);
  const padLeft = parseFloat(style.paddingLeft);
  const destLeft = box.left + padLeft;
  const destWidth = box.width - padLeft - parseFloat(style.paddingRight);
  const destTop = parseFloat(style.paddingTop);

  const from = frame.getBoundingClientRect();
  // 목록은 0.85로 가라앉아 있고(§13.6) 호버 중이면 1이다. 상세 히어로는 항상 1이라
  // 그 차이를 비행 중에 메우지 않으면 클론을 걷는 순간 이미지가 밝아지며 튄다.
  // 클래스가 아니라 지금 값을 읽는 이유: 아래에서 인라인 style을 통째로 지우므로
  // 호버로 올라간 값이 사라져 출발 순간에 거꾸로 어두워진다
  const fromOpacity = getComputedStyle(frame).opacity;
  const clone = makeClone(frame);

  // 배치·레이어는 globals.css의 #flip-clone이 갖는다. 여기서는 좌표만 준다
  gsap.set(clone, {
    top: from.top,
    left: from.left,
    width: from.width,
    height: from.height,
    opacity: fromOpacity,
  });
  // 목적지를 감추는 시점은 클론을 붙이기 직전이다 — 상세가 마운트되기 전에
  // 켜 두어야 첫 페인트부터 가려진다(라우트 전환이 이 함수 뒤에 일어난다)
  document.documentElement.dataset[FLIPPING] = "";
  document.body.appendChild(clone);

  const state = Flip.getState(clone);
  gsap.set(clone, {
    top: destTop,
    left: destLeft,
    width: destWidth,
    height: (destWidth * 9) / 16, // 16:9 대표 이미지(§13.6)
  });

  Flip.from(state, {
    duration: DUR.hero,
    ease: EASE.settle,
    // 상세 히어로는 같은 src라 캐시에서 즉시 그려지고, 클론은 그 위에 정확히
    // 안착한 뒤 사라진다 — 제거 시점에 이미지가 바뀌지 않는다(§6.2 전제)
    onComplete: removeClone,
  });
  // 상세 히어로의 밝기(1)로 맞춰 착지시킨다 — Flip은 위치·크기만 다룬다
  gsap.to(clone, { opacity: 1, duration: DUR.hero, ease: EASE.settle });
  // 트윈이 죽어도(라우트 실패·즉시 뒤로가기) 잔여 클론이 남지 않는다
  failsafe = gsap.delayedCall(DUR.cloneFailsafe, removeClone);

  // 전환 중 스크롤이 좌표를 흔든다(§6.2)
  const smoother = ScrollSmoother.get();
  // 복귀에서 되돌릴 자리를 여기서 잡는다 — 목록의 좌표는 이 순간에만 정확하다
  returnScroll = smoother ? smoother.scrollTop() : window.scrollY;
  smoother?.paused(true);
}

/**
 * 상세 히어로를 띄운 채 목록으로 돌아간다(§7 공간 일관성 — 들어온 길로 나간다).
 *
 * 정방향과 다른 점: **목적지가 아직 존재하지 않는다.** 목록은 라우트 전환 뒤에
 * 마운트되고, 그 좌표는 Hero 핀이 문서를 120vh 늘린 뒤에야 확정된다(실측:
 * `#work` top이 900 → 1980으로 바뀐다). 그래서 여기서는 클론만 띄우고
 * 목적지 계산은 목록이 부르는 landOnList에 넘긴다.
 */
export function flipToList(frame: HTMLElement, slug: string) {
  if (window.matchMedia(MQ.reduced).matches) return;

  failsafe?.kill();
  removeClone();

  const from = frame.getBoundingClientRect();
  const clone = makeClone(frame);
  gsap.set(clone, {
    top: from.top,
    left: from.left,
    width: from.width,
    height: from.height,
  });
  // 떠나는 상세 히어로를 감춘다 — 클론과 원본이 같은 자리에 겹쳐 있다(P29)
  document.documentElement.dataset[FLIPPING] = "";
  document.body.appendChild(clone);

  pendingSlug = slug;
  // 목록이 끝내 부르지 않아도(라우트 실패) 클론이 남지 않는다.
  // 라우트 전환 + 목록 마운트를 건너야 해 정방향보다 넉넉히 잡는다
  failsafe = gsap.delayedCall(DUR.cloneFailsafe * 2, removeClone);
}

/**
 * 목록이 마운트된 뒤 클론을 떠났던 행 자리에 착지시킨다.
 * 좌표를 재기 전에 스크롤을 그 행으로 되돌린다 — ScrollSmoother가
 * body.style.height를 잡고 #smooth-content에 transform을 걸어 `/#work`
 * 네이티브 앵커가 죽어 있다(실측: 해시가 있어도 scrollTop 0으로 착지).
 */
export function landOnList(section: HTMLElement) {
  // pendingSlug는 여기서 지우지 않는다 — 프리로더가 isReturning()으로 읽어
  // 커튼과 scrollTo(0)를 건너뛰는데, 실행 순서상 이 함수가 먼저 돌 수 있다.
  // 먼저 지우면 프리로더가 첫 방문으로 오인해 스크롤을 0으로 밀어버린다(실측)
  const slug = pendingSlug;
  if (!slug || landing) return;

  const clone = document.getElementById(CLONE_ID);
  if (!clone) {
    pendingSlug = undefined;
    return;
  }
  landing = true;

  const frameOf = () =>
    section.querySelector<HTMLElement>(`[data-row="${slug}"] [data-frame]`);

  const done = () => {
    pendingSlug = undefined;
    landing = false;
  };

  /**
   * 목표 행의 화면 좌표가 멎을 때까지 기다린 뒤 next를 부른다.
   * 두 번 쓴다 — ① Hero 핀이 문서를 120vh 늘리고 ScrollTrigger.refresh()가
   * 좌표를 다시 잡는 동안(실측 2166 → 4083 → 3386 → 3198), ② 스크롤 복원
   * 뒤 ScrollSmoother가 transform을 lerp로 따라가는 동안(실측 3428 → 1045
   * → 338 → 160 → 114). refresh 이벤트를 한 번 듣는 방식은 ①의 첫 신호에
   * 걸려 아직 흔들리는 값을 읽었고, rAF 한 프레임 양보는 ②를 못 넘겼다
   */
  const settle = (next: (frame: HTMLElement) => void) => {
    let last = NaN;
    let stable = 0;
    let frames = 0;
    const step = () => {
      const frame = frameOf();
      if (!frame) {
        removeClone();
        return done();
      }
      // 잠금 중에는 좌표가 안 움직여 '안정'으로 오판된다. 그 상태에서 스크롤을
      // 복원하면 scrollTop만 바뀌고 content transform은 멈춰 있다가, 프리로더가
      // 잠금을 푸는 순간 lerp로 흘러간다 — 실측 rowTop 1590 → 268에 1초.
      // 그동안 클론은 fixed라 제자리에 붙박이고 배경만 흐른다.
      // frames는 계속 센다 — 잠금이 끝내 안 풀려도 90프레임이면 포기하고 진행한다
      if (ScrollSmoother.get()?.paused() && ++frames <= 90) {
        return requestAnimationFrame(step);
      }
      const y = Math.round(frame.getBoundingClientRect().top);
      stable = y === last ? stable + 1 : 0;
      last = y;
      // 2프레임 연속 같은 값이면 확정. 90프레임(≈1.5초)이면 포기하고 진행
      if (stable >= 2 || ++frames > 90) return next(frame);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const fly = (frame: HTMLElement) => {
    const to = frame.getBoundingClientRect();
    // 목적지는 클론이 걷힐 때까지 감춘다. 목록 프레임은 `main >`의 직속
    // 자식이 아니라 globals.css의 [data-flipping] 규칙에 걸리지 않는다
    frame.style.visibility = "hidden";
    hiddenTarget = frame;

    const state = Flip.getState(clone);
    gsap.set(clone, {
      top: to.top,
      left: to.left,
      width: to.width,
      height: to.height,
    });
    Flip.from(state, {
      duration: DUR.hero,
      ease: EASE.settle,
      onComplete: removeClone,
    });
    // 목록 프레임은 0.85로 가라앉아 있다(§13.6). 상세는 1이라 그 차이를
    // 비행 중에 메우지 않으면 걷는 순간 이미지가 어두워지며 튄다
    gsap.to(clone, {
      opacity: getComputedStyle(frame).opacity,
      duration: DUR.hero,
      ease: EASE.settle,
    });
    failsafe?.kill();
    failsafe = gsap.delayedCall(DUR.cloneFailsafe, removeClone);
    done();
  };

  settle((frame) => {
    // 행이 화면에 오도록 스크롤을 복원한다 — ScrollSmoother가
    // body.style.height를 잡고 #smooth-content에 transform을 걸어
    // `/#work` 네이티브 앵커가 죽어 있다(실측: 해시가 있어도 scrollTop 0).
    //
    // 떠날 때의 스크롤을 그대로 되돌린다. 행을 화면 상단(0.18)에 올리면
    // 그 자리가 상세 히어로의 자리(pt-section, 실측 126)와 겹쳐 **비행 거리가
    // 사라진다** — 실측 1440×900에서 출발 126 → 목적지 114, 12px이었다.
    // 프레임 크기는 목록·상세가 둘 다 전폭 aspect-video라 애초에 같으므로
    // (1290×726) 세로 이동이 죽으면 클론이 제자리에 붙박인 채 걷힌다.
    // 저장값을 쓰면 정방향과 정확히 대칭인 거리가 되고, 떠났던 화면이
    // 그대로 돌아온다(§7 들어온 길로 나간다).
    // 0.18 폴백은 상세로 직접 진입한 경우 — 되돌릴 자리가 없다
    const smoother = ScrollSmoother.get();
    const current = smoother ? smoother.scrollTop() : window.scrollY;
    const target =
      returnScroll ??
      Math.max(
        0,
        current + frame.getBoundingClientRect().top - window.innerHeight * 0.18,
      );
    const snap = () => {
      if (smoother) smoother.scrollTo(target, false);
      else window.scrollTo(0, target);
    };
    snap();

    // **복원해 놓아도 `ScrollTrigger.refresh()`가 스무더를 되돌린다.** refresh는
    // content transform을 0에서 다시 계산하고, 스무더는 그 거리를 lerp로 따라간다
    // — 실측 t=273에 cy −2099로 안정이던 것이 t=290에 −220으로 리셋되고 1초에
    // 걸쳐 흘러갔다(native scrollY는 2099로 내내 고정이었다). 클론은 fixed라
    // 그동안 제자리에 붙박이고 **배경만 스크롤된다** — 보고된 그림 그대로다.
    // refresh는 프리로더 unlock·Hero 핀(P27)·Contact ResizeObserver가 각자
    // 부르므로 순서로는 못 막고, `smoother.smooth(0)`으로 lerp를 눌러도 refresh가
    // 설정을 다시 읽어 덮어쓴다(실측). 그래서 **올 때마다 다시 스냅**한다.
    // 리스너를 떼는 곳은 removeClone 한 곳(성공·페일세이프 양쪽이 지난다)
    // **한 번 눌러서는 안 잡힌다 — 착지가 끝날 때까지 매 프레임 다시 누른다.**
    // `scrollTo(v, false)`는 `render()`로 화면만 그 자리에 그릴 뿐 스무더의
    // 스크럽 트윈 진행률은 건드리지 않는다(ScrollSmoother.js:174). 그래서 약
    // 200ms 뒤 그 트윈이 주도권을 가져가며 **0(Hero)에서부터** 목표까지 lerp를
    // 그린다 — 실측: winY는 2099로 내내 고정인데 렌더만 2099 → 233으로 무너져
    // 800ms에 걸쳐 되올라왔다. 클론은 fixed라 그동안 제자리에 붙박이고
    // **Hero부터 Project까지 배경만 스크롤된다**(사용자 제보).
    // refresh 이벤트도, 스무더 재생성도, paused도 아니었다 — 전부 실측으로
    // 배제했다. 매 프레임 누르면 그 트윈이 무엇을 하든 화면은 제자리다.
    // 멈추는 조건은 `resnap`이 지워질 때(removeClone 한 곳)와 프레임 상한이다
    resnap = snap;
    let held = 0;
    const hold = () => {
      if (!resnap || ++held > 120) return;
      snap();
      requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);

    settle(fly);
  });
}
