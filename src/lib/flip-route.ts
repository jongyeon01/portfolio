import { gsap, Flip, ScrollSmoother, ScrollTrigger, DUR, EASE, MQ } from "@/lib/gsap";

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

// 떠날 때 행이 있던 **화면 위치**. 클론 없이 돌아오는 경로에서 그 자리를
// 되돌린다(§7). 스크롤 숫자를 저장하면 안 된다 — 복귀 시 Hero 핀·Contact
// 스페이서 때문에 문서 좌표가 달라져 같은 스크롤값이 다른 자리를 가리킨다
// (실측: 2300을 되돌렸더니 행이 66이 아니라 1060에 앉았다)
let returnRowTop: number | undefined;

// 착지 동안 스무더를 멈춰 뒀다는 표식. 풀 대상이 있는지 이 값으로 가른다
let releaseSmoother = false;

// ScrollSmoother가 transform을 거는 콘텐츠. 멈춰 둔 동안에는 스무더가 화면을
// 그리지 않으므로 여기에 직접 그린다
const CONTENT = "#smooth-content";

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
  // 멈춰 뒀던 스무더도 여기서 푼다. 페일세이프도 이 함수를 지나므로 트윈이
  // 죽어도 스크롤이 영영 잠긴 채 남지 않는다.
  // 풀리는 순간 스무더는 currentY(= −target)에서 네이티브 스크롤(= target)로
  // 가는데 둘이 같은 값이라 이동이 없다 — 그래서 튀지 않는다
  if (releaseSmoother) {
    ScrollSmoother.get()?.paused(false);
    releaseSmoother = false;
  }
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

  // 클론 없이 돌아오는 경로가 되돌릴 자리 — 이 순간의 화면 위치가 곧 그 값이다
  returnRowTop = from.top;

  // 전환 중 스크롤이 좌표를 흔든다(§6.2)
  ScrollSmoother.get()?.paused(true);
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

  // 클론을 만들든 말든 목록은 제 자리로 돌아가야 한다 — 먼저 세운다
  pendingSlug = slug;

  const from = frame.getBoundingClientRect();
  // **화면에 절반도 안 남았으면 클론을 만들지 않는다.** 공유 요소 전환은 그
  // 요소가 두 화면 모두에 보일 때만 뜻이 있다. 상세를 읽으며 내려간 뒤
  // 본문 끝 링크로 나가면 히어로는 화면 밖이고(실측 top −772), 그래도 클론을
  // 띄우면 **보이지도 않던 이미지가 900px을 날아와 제자리를 찾는다** —
  // 사용자가 말한 "이미지가 원래 자리로 맞춰지는 모션"이 이것이다.
  // 이 경로는 그냥 페이지 이동이다: landOnList가 스크롤만 되돌린다
  const visible = Math.min(from.bottom, window.innerHeight) - Math.max(from.top, 0);
  if (visible < from.height / 2) return;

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
  // 목록이 끝내 부르지 않아도(라우트 실패) 클론이 남지 않는다.
  // 라우트 전환 + 목록 마운트를 건너야 해 정방향보다 넉넉히 잡는다
  failsafe = gsap.delayedCall(DUR.cloneFailsafe * 2, removeClone);
}

/**
 * 목록이 마운트된 뒤 클론을 제 행 자리에 착지시킨다 — 정확히는 **행을
 * 클론 아래로 가져와** 이미지가 한 픽셀도 움직이지 않게 만든다(아래 target).
 * 좌표를 재기 전에 스크롤을 그 행으로 옮긴다 — ScrollSmoother가
 * body.style.height를 잡고 #smooth-content에 transform을 걸어 `/#work`
 * 네이티브 앵커가 죽어 있다(실측: 해시가 있어도 scrollTop 0으로 착지).
 */
export function landOnList(section: HTMLElement) {
  // pendingSlug는 여기서 지우지 않는다 — 프리로더가 isReturning()으로 읽어
  // 커튼과 scrollTo(0)를 건너뛰는데, 실행 순서상 이 함수가 먼저 돌 수 있다.
  // 먼저 지우면 프리로더가 첫 방문으로 오인해 스크롤을 0으로 밀어버린다(실측)
  const slug = pendingSlug;
  if (!slug || landing) return;

  // 클론은 없을 수 있다 — 상세 히어로가 화면 밖이면 flipToList가 만들지 않는다.
  // 그때도 스크롤 복원은 해야 하므로 여기서 되돌아가지 않는다
  const clone = document.getElementById(CLONE_ID);
  landing = true;

  // **스무더는 눈에 띄는 즉시 멈춘다**(아래 settle의 매 프레임). 여기서 한 번만
  // 잡으면 안 된다 — 마운트 순서상 이 시점에는 아직 null이고, 뒤늦게 생겨
  // 상세에서 넘어온 네이티브 스크롤을 향해 lerp를 시작한다. 그러면 좌표가
  // 매 프레임 1px씩 움직여(실측 cy −898 → −897을 1초에 걸쳐) settle이 2프레임
  // 연속 같은 값을 영영 못 얻고 90프레임 타임아웃까지 헛돈다 —
  // 실측 착지가 272ms에서 1863ms로 밀렸다.
  // 푸는 곳은 removeClone 한 곳이다(성공·페일세이프 양쪽이 지난다)
  // 한 번 멈췄다고 표식만 세우면 안 된다 — React 19 Strict Mode가 SmoothScroll
  // 이펙트를 두 번 돌려 **인스턴스가 교체되고**, 우리가 멈춘 건 죽은 쪽이라
  // 새 스무더가 그대로 lerp를 시작한다(실측 cy −1193 → −983). 매 프레임
  // 지금 살아 있는 인스턴스를 본다
  const holdSmoother = () => {
    const sm = ScrollSmoother.get();
    if (!sm || sm.paused()) return;
    sm.paused(true);
    releaseSmoother = true;
  };
  holdSmoother();

  const frameOf = () =>
    section.querySelector<HTMLElement>(`[data-row="${slug}"] [data-frame]`);

  const done = () => {
    pendingSlug = undefined;
    returnRowTop = undefined;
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
      holdSmoother();
      const frame = frameOf();
      if (!frame) {
        removeClone();
        return done();
      }
      // 잠금 중이라고 기다리면 안 된다 — 스크롤 복원 뒤에는 **우리가** 스무더를
      // 멈춰 두므로(아래), 그 가드가 자기 잠금에 걸려 90프레임을 헛기다린다
      // (실측 비행 시작이 142ms → 1617ms로 밀렸다)
      const y = Math.round(frame.getBoundingClientRect().top);
      stable = y === last ? stable + 1 : 0;
      last = y;
      // 2프레임 연속 같은 값이면 확정. 90프레임(≈1.5초)이면 포기하고 진행
      if (stable >= 2 || ++frames > 90) return next(frame);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const fly = (flying: HTMLElement, frame: HTMLElement) => {
    const to = frame.getBoundingClientRect();
    // 목적지는 클론이 걷힐 때까지 감춘다. 목록 프레임은 `main >`의 직속
    // 자식이 아니라 globals.css의 [data-flipping] 규칙에 걸리지 않는다
    frame.style.visibility = "hidden";
    hiddenTarget = frame;

    // 정렬이 맞았으면 델타가 0이라 이 Flip은 아무것도 움직이지 않는다 —
    // 그게 정상이다. 실제로 움직이는 건 스크롤이 클램프된 극단(문서 끝 근처
    // 행)뿐이고, 거기서만 남은 거리를 메운다. 분기를 두지 않는 이유:
    // 델타 0인 Flip은 그 자체로 무동작이라 조건문이 하는 일이 없다
    const state = Flip.getState(flying);
    gsap.set(flying, {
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
    gsap.to(flying, {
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
    // **목적지 행을 클론 바로 아래에 정렬한다 — 비행 거리를 0으로 만든다.**
    // 목록 프레임과 상세 히어로는 같은 컨테이너의 전폭 aspect-video라 크기가
    // 항상 같고(실측 1290×726), 726px 이미지를 클릭하려면 그것이 화면 상단에
    // 있어야 하므로 두 자리는 태생적으로 겹친다 — 실측 세 번 모두 4~15px였다.
    // 그 10px을 0.9초에 걸쳐 기어가면 '전환'이 아니라 '어긋났다가 맞춰지는
    // 보정'으로 읽힌다(사용자 제보). 공유 요소는 두 화면에서 같은 자리라면
    // **움직이지 않는 것이 정답**이고, 그게 가장 강한 공간 연속성이다.
    // 이전에는 떠날 때 스크롤(returnScroll)을 되돌렸는데 그래도 15px이라
    // 증상이 그대로였다 — 거리를 만들려 하지 말고 0으로 못 박는다.
    // 새 스크롤은 옛 값과 평균 10px 차이라 "들어온 길로 나간다"(§7)도 그대로다.
    // 클램프가 필요한 이유: 문서 끝 근처 행이면 요청값이 maxScroll을 넘어
    // 정렬이 덜 된다 — 그 남은 거리는 아래 Flip이 그대로 메운다(폴백 겸용).
    //
    // 기준점(anchor)만 갈린다: 클론이 있으면 그 클론의 화면 위치, 없으면
    // (상세 히어로가 화면 밖이었다) 떠날 때 행이 있던 화면 위치. 어느 쪽이든
    // "행을 그 자리에 데려다 놓는" 같은 식이다. 0.18은 상세로 직접 진입해
    // 되돌릴 자리조차 없는 경우의 폴백이다
    const smoother = ScrollSmoother.get();
    const current = smoother ? smoother.scrollTop() : window.scrollY;
    const rowTop = frame.getBoundingClientRect().top;
    const anchor = clone
      ? clone.getBoundingClientRect().top
      : (returnRowTop ?? window.innerHeight * 0.18);
    const target = gsap.utils.clamp(
      0,
      ScrollTrigger.maxScroll(window),
      current + rowTop - anchor,
    );
    // **착지 동안에는 스무더를 멈춰 둔다.** `scrollTo(v, false)`는 `render()`로
    // 화면만 그 자리에 그릴 뿐 스무더의 스크럽 트윈 진행률은 건드리지 않아서
    // (`ScrollSmoother.js:174`) 약 200ms 뒤 그 트윈이 주도권을 가져가 **0(Hero)
    // 에서부터** 목표까지 lerp를 그린다 — 실측 `window.scrollY`는 2099로 내내
    // 고정인데 렌더만 2099 → 233으로 무너져 800ms에 걸쳐 되올라왔다.
    // 매 프레임 `scrollTo`로 눌러 이기는 방법도 써 봤는데 `isProxyScrolling`이
    // 켜진 채 남아 **착지 뒤 스크롤이 통째로 죽었다**(실측 native 2139인데 렌더
    // −2098 고정). 멈춰 두면 그 트윈이 아예 돌지 않는다.
    // paused 중 `scrollTop()`은 `currentY`만 세팅하고 `render()`를 건너뛰므로
    // (같은 174행) 화면은 여기서 직접 그린다. 푸는 곳은 removeClone 한 곳 —
    // 페일세이프도 그곳을 지나므로 트윈이 죽어도 스크롤이 잠긴 채 남지 않는다
    if (smoother) {
      smoother.scrollTop(target); // currentY와 네이티브 스크롤을 함께 맞춘다
      gsap.set(CONTENT, { y: -target });
    } else {
      window.scrollTo(0, target);
    }

    // 클론이 없으면 비행도 없다 — 잠금만 풀고 끝낸다. **바로 풀면 안 된다**:
    // 2프레임 뒤에 풀었더니 스무더의 스크럽 트윈이 주도권을 가져가 착지를
    // 통째로 되돌렸다(실측 t=1047에 행 66으로 정확히 앉았다가 t=1096에
    // 1060으로 994px 끌려갔다). 비행이 있는 경로가 DUR.hero 뒤에 푸는 것과
    // 같은 간격을 준다 — 그 창에서는 되돌림이 관측되지 않는다
    if (!clone) {
      failsafe?.kill();
      failsafe = gsap.delayedCall(DUR.hero, removeClone);
      return done();
    }

    settle((landed) => fly(clone, landed));
  });
}
