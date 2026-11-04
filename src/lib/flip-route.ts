import { gsap, ScrollSmoother, ScrollTrigger, DUR, EASE, MQ } from "@/lib/gsap";

/**
 * 라우트 전환 (§6.2). 상세 → 목록은 클론 복귀, 목록 → 상세는 accent 판 이어받기
 * (wipeToDetail — 비행 없음, 2026-10-20에 비행을 제거한 뒤 2026-10-30 도입).
 *
 * 라우트가 바뀌면 원본 DOM이 사라지므로 fixed 클론을 매개로 두 페이지를 잇는다. 클론은 #smooth-wrapper 바깥(body)에
 * 둔다 — 안에 두면 #smooth-content의 transform이 fixed 기준계를 뺏는다(§5.2 함정 1).
 */

// 클론은 React 밖에 살아 언마운트로 사라지지 않는다 — id로 찾아 걷는다
const CLONE_ID = "flip-clone";

// 강제 제거 예약은 하나만 살려 둔다. 이전 전환의 타이머가 남아 있으면
// 3초 안에 다시 눌렀을 때 비행 중인 새 클론을 걷어 화면에서 팝한다
let failsafe: GSAPTween | undefined;

// 클론 표식. 복귀 클론이 떠나는 상세 히어로와 같은 자리에 겹쳐 있어
// 원본을 감춘다. 감추는 일은 globals.css가 하고 여기서는 표식만 켠다
const FLIPPING = "flipping";

// 착지 중 표식. 목록이 제 행으로 스크롤될 때까지 페이지를 덮는다 — 그 3프레임
// 동안 화면이 엉뚱한 자리를 비춘다(실측 약 35ms). 감추는 일은 globals.css가 한다
const LANDING = "landing";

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

// 축소 비행 동안 숨긴 목적지 카드 프레임. removeClone이 되살린다
let landingFrame: HTMLElement | undefined;

// ScrollSmoother가 transform을 거는 콘텐츠. 멈춰 둔 동안에는 스무더가 화면을
// 그리지 않으므로 여기에 직접 그린다
const CONTENT = "#smooth-content";

/**
 * 상세에서 목록으로 돌아오는 중인가. Hero 진입과 목록 행 진입을 재생 없이
 * 즉시 끝내는 판단에 쓴다 — 이미 본 연출이고, 도는 동안 착지 좌표가 흔들린다
 */
export function isReturning() {
  return pendingSlug !== undefined;
}

function removeClone() {
  document.getElementById(CLONE_ID)?.remove();
  // 성공 경로(onComplete)와 강제 제거(failsafe)가 모두 이 함수를 지난다 —
  // 표식 해제를 여기 두어야 트윈이 죽어도 히어로가 영영 숨지 않는다
  delete document.documentElement.dataset[FLIPPING];
  // 착지 덮개도 여기서 푼다 — 트윈이 죽어도 화면이 영영 가려지지 않는다
  delete document.documentElement.dataset[LANDING];
  // 멈춰 뒀던 스무더도 여기서 푼다. 페일세이프도 이 함수를 지나므로 트윈이
  // 죽어도 스크롤이 영영 잠긴 채 남지 않는다.
  // 풀리는 순간 스무더는 currentY(= −target)에서 네이티브 스크롤(= target)로
  // 가는데 둘이 같은 값이라 이동이 없다 — 그래서 튀지 않는다
  if (releaseSmoother) {
    ScrollSmoother.get()?.paused(false);
    releaseSmoother = false;
  }
  // 축소 비행 동안 숨겼던 목적지 카드를 되살린다
  if (landingFrame) {
    landingFrame.style.visibility = "";
    landingFrame = undefined;
  }
}

/**
 * 프레임의 fixed 클론을 만든다(좌표는 호출자가 준다).
 * 프레임 자신의 style만 지운다 — 안쪽 이미지의 인라인 style은 next/image의
 * fill 배치라 건드리면 안 되고, 오버스캔 박스에는 이제 지울 것이 없다
 * (목록 패럴랙스를 걷어내 transform이 붙지 않는다)
 */
function makeClone(frame: HTMLElement) {
  const clone = frame.cloneNode(true) as HTMLElement;
  clone.id = CLONE_ID;
  clone.removeAttribute("style");
  return clone;
}

/**
 * 상세로 떠나는 행의 화면 위치를 기록한다 — 클론 없이 돌아오는 복귀가
 * 행을 이 자리로 되돌린다(landOnList). 상세로 들어가는 비행은 2026-10-20에
 * 제거했다(사용자 요청) — 지금 남은 Flip은 복귀 경로뿐이다
 */
export function rememberRow(frame: HTMLElement) {
  returnRowTop = frame.getBoundingClientRect().top;
}

// 판을 이어받을 상세의 slug. 착지 트윈이 끝날 때 지운다 — 읽는 순간 지우면
// Strict Mode의 두 번째 실행이 못 읽어 판 없이 사진이 그냥 뜬다
let enterSlug: string | undefined;

/** 이 상세가 목록의 판을 이어받아 열려야 하는가 */
export function isEntering(slug: string) {
  return enterSlug === slug;
}

/** 상세 판 트윈이 끝났다 — 다음 직접 방문에서 다시 열리지 않게 지운다 */
export function endEnter() {
  enterSlug = undefined;
}

/**
 * 클릭한 행의 accent 판을 다시 들여 사진을 덮은 뒤 go()로 이동한다.
 * 상세 히어로가 같은 판으로 시작해 빠져나가며 사진을 연다(ProjectDetail) —
 * 두 화면이 같은 ProjectImage라 덮인 사각형과 열리는 사각형이 같다.
 * 연출을 건너뛰면 false — 호출자가 기본 이동(Link)에 맡긴다
 */
export function wipeToDetail(frame: HTMLElement, slug: string, go: () => void) {
  const wipe = frame.querySelector<HTMLElement>("[data-wipe]");
  if (!wipe || window.matchMedia(MQ.reduced).matches) return false;

  // 절반도 안 보이면 덮는 장면이 안 보인다 — flipToList와 같은 기준
  const r = frame.getBoundingClientRect();
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  if (visible < r.height / 2) return false;

  enterSlug = slug;
  // 진입이 끝나 오른쪽에 빠져 있으면 왼쪽에서 다시 들어온다(좌 → 우 한 방향).
  // 진입 도중이면 그 자리에서 덮는다
  const x = gsap.getProperty(wipe, "xPercent") as number;
  gsap.fromTo(
    wipe,
    { xPercent: x >= 100 ? -100 : x, opacity: 1 },
    { xPercent: 0, duration: DUR.base, ease: EASE.swift, overwrite: "auto", onComplete: go },
  );
  return true;
}

/**
 * 상세 히어로를 띄운 채 목록으로 돌아간다(§7 공간 일관성 — 들어온 길로 나간다).
 *
 * **목적지가 아직 존재하지 않는다.** 목록은 라우트 전환 뒤에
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
  // 라우트 전환 + 목록 마운트를 건너야 해 기본값의 두 배로 잡는다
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
  // pendingSlug는 여기서 지우지 않는다 — Hero가 isReturning()으로 읽어 진입을
  // 건너뛰는데, 실행 순서상 이 함수가 먼저 돌 수 있다. 먼저 지우면 Hero가 첫
  // 방문으로 오인해 진입을 처음부터 재생한다
  const slug = pendingSlug;
  if (!slug || landing) return;

  // 클론은 없을 수 있다 — 상세 히어로가 화면 밖이면 flipToList가 만들지 않는다.
  // 그때도 스크롤 복원은 해야 하므로 여기서 되돌아가지 않는다
  const clone = document.getElementById(CLONE_ID);
  landing = true;
  // 스크롤이 맞을 때까지 덮는다. done()에서 푼다(모든 종료 경로가 지난다)
  document.documentElement.dataset[LANDING] = "";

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
    // 여기서 푼다 — 스크롤이 이미 제자리이므로 드러나는 첫 프레임이 곧 정답이다
    delete document.documentElement.dataset[LANDING];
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
    // 기준점(anchor)만 갈린다: 카드가 히어로와 같은 크기(1열)면 그 클론의 화면
    // 위치(거리 0), 크기가 다르면(lg 이상 7fr 사진, 2026-11-04) 떠날 때 카드가 있던
    // 화면 위치 — 어차피 축소 비행이 생기므로 "있던 자리로 돌아간다"가 낫다.
    // 클론이 없으면(상세 히어로가 화면 밖이었다) 역시 떠날 때 자리다.
    // 0.18은 상세로 직접 진입해 되돌릴 자리조차 없는 경우의 폴백이다
    const smoother = ScrollSmoother.get();
    const current = smoother ? smoother.scrollTop() : window.scrollY;
    const rowRect = frame.getBoundingClientRect();
    const rowTop = rowRect.top;
    const from = clone?.getBoundingClientRect();
    const sameSize = !!from && Math.abs(from.width - rowRect.width) < 1;
    const anchor = from && (sameSize || returnRowTop === undefined)
      ? from.top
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

    // **1열(카드 = 히어로 크기)이면 비행이 없다 — 목적지 행을 클론 자리로
    // 데려왔으니 옮길 것이 없다(P35).** 클론은 라우트 교체 프레임만 덮고 이
    // 프레임에 걷는다. lg 이상(7fr 사진)이면 아래에서 축소 비행한다.
    // 클론과 행의 크롭은 항상 같다 — 목록 패럴랙스를 걷어냈기 때문이다
    // (그전에는 클론이 패럴랙스 0, 행은 스크롤만큼 흘러 있어 걷는 프레임에
    // 프레임은 가만히 있는데 사진만 위로 톡 튀었다. 실측 9~10px, 1프레임).
    // 나중에 목적지 크롭을 클론에 맞춰 넣는 방법은 원리상 막힌다: 스크롤이
    // 정착한 뒤에야 그 값을 알 수 있고, 그때 크롭을 바꾸면 그 변경 자체가
    // 배경이 멈춘 프레임의 단독 사건이 된다(실측 +89px로 더 나빠졌다)
    // 잠금 해제는 DUR.hero 뒤다 — 바로 풀면 스무더의 스크럽 트윈이 주도권을
    // 가져가 착지를 통째로 되돌린다(실측 t=1047에 행 66으로 정확히 앉았다가
    // t=1096에 1060으로 994px 끌려갔다)
    failsafe?.kill();
    if (clone && from && !sameSize) {
      // **lg 이상 — 전폭 클론을 7fr 사진으로 축소 비행시킨다(2026-11-01 도입, 2026-11-04 7fr).**
      // 두 프레임이 모두 16:9라 균일 scale 하나로 맞고, 오버스캔 박스가 %라
      // 크롭도 같은 비율로 줄어든다. width/height가 아니라 transform이라
      // 레이아웃 재계산이 없다. 비행 중에는 목적지 카드를 숨긴다(두 장 겹침 방지) —
      // 복원은 removeClone이 맡아 트윈이 죽어도 카드가 숨은 채 남지 않는다.
      // 이 콜백은 rAF 안이라 useGSAP context 밖이다 — Strict Mode revert에 안 죽는다
      const to = frame.getBoundingClientRect();
      frame.style.visibility = "hidden";
      landingFrame = frame;
      failsafe = gsap.to(clone, {
        x: to.left - from.left,
        y: to.top - from.top,
        scale: to.width / from.width,
        transformOrigin: "0 0",
        duration: DUR.hero,
        ease: EASE.settle,
        onComplete: removeClone,
      });
    } else {
      clone?.remove();
      failsafe = gsap.delayedCall(DUR.hero, removeClone);
    }
    // 덮개는 지금 푼다 — 비행 중에도 목록이 보여야 한다
    done();
  });
}
