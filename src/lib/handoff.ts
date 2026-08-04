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

/** Hero가 fonts.ready 이후 만든 진입 타임라인을 등록한다(해제 시 null) */
export function registerHeroIntro(tl: GSAPTimeline | null) {
  intro = tl;
  if (released) tl?.play(); // 신호가 이미 지나갔으면 즉시 재생
}

/** 프리로더 퇴장 타임라인이 handoffOverlap 지점에서 호출한다 */
export function releaseHeroIntro() {
  released = true;
  intro?.play();
}
