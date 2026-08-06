/**
 * 프리로더 → Hero 인계 (§6.0 "Hero 인계").
 * 둘은 page.tsx의 형제라 타임라인을 직접 넘길 수 없다.
 *
 * released 플래그가 순서 역전을 막는다: Hero의 SplitText는 fonts.ready를
 * 기다리므로(K6) 강제 퇴장(K11) 경로에서는 인계 신호가 먼저 도착할 수 있다.
 * 그때 신호를 흘리면 나중에 만들어진 from 트윈이 Hero를 숨긴 채로 굳힌다.
 */
let intro: GSAPTimeline | null = null;
let released = false;
// 즉시 종료 요청. 상세에서 돌아온 경우가 이에 해당한다 — 진입을 처음부터
// 재생하면 핀이 0.9초 뒤에나 생겨 되돌아갈 행의 좌표가 그동안 확정되지 않는다
let instant = false;

// progress(1)은 onComplete를 부르지 않는다(GSAP는 재생으로 도달할 때만 부른다).
// Hero의 핀 생성이 onComplete에 걸려 있으므로 여기서 직접 이어준다
function finish(tl: GSAPTimeline) {
  tl.progress(1);
  tl.eventCallback("onComplete")?.();
}

/** Hero가 fonts.ready 이후 만든 진입 타임라인을 등록한다(해제 시 null) */
export function registerHeroIntro(tl: GSAPTimeline | null) {
  intro = tl;
  if (!released || !tl) return; // 신호가 아직이면 기다린다
  if (instant) finish(tl);
  else tl.play(); // 신호가 이미 지나갔으면 즉시 재생
}

/**
 * 프리로더 퇴장 타임라인이 handoffOverlap 지점에서 호출한다.
 * skip=true면 재생 없이 최종 상태로 건너뛴다(상세에서 복귀한 경우).
 */
export function releaseHeroIntro(skip = false) {
  released = true;
  instant = skip;
  if (!intro) return;
  if (skip) finish(intro);
  else intro.play();
}

// --- 관통 핀 준비 신호 (P30) ---
//
// Hero 관통 핀은 진입이 끝난 뒤에야 만들어진다(중간값이 스크럽 시작값으로
// 굳는 걸 막으려고). 그런데 프리로더는 커튼이 걷히는 즉시 스크롤을 열어서
// **핀이 없는 683ms 구멍**이 생긴다(실측: 커튼 1987ms, 핀 2670ms).
// 그 사이에 스크롤하면 핀 없는 Hero가 그냥 밀려 올라가다가, 핀이 생기는
// 순간 문서가 1080px(120vh) 늘고 Hero가 top:0에 붙으며 화면이 위로 튄다.
// 새로고침해야만 보이는 이유가 이것이다 — 구멍은 로드당 한 번만 열린다.
//
// 그래서 잠금 해제를 이 신호에 건다. 설계가 "핀이 설 때까지 스크롤하지
// 않는다"를 전제만 하고 강제하지 않았던 것을 강제한다.
let pinned = false;
let waiting: (() => void) | null = null;

/** Hero가 핀을 만들고 refresh까지 끝낸 뒤 호출한다 */
export function notifyHeroPinned() {
  pinned = true;
  const cb = waiting;
  waiting = null;
  cb?.();
}

/**
 * 핀이 이미 섰으면 즉시, 아니면 설 때 실행한다.
 * **호출자가 실패 대비 타이머를 함께 걸어야 한다** — reduced 분기와
 * 폰트 로드 실패(K11 강제 퇴장)에서는 핀이 영영 만들어지지 않는다.
 */
export function whenHeroPinned(run: () => void) {
  if (pinned) {
    run();
    return;
  }
  waiting = run;
}
