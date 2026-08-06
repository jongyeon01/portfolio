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
