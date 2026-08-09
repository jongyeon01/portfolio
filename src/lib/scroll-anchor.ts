import { gsap, ScrollSmoother, ScrollTrigger } from "@/lib/gsap";

/**
 * 리사이즈로 뷰포트 **높이**가 바뀌어도 보던 자리를 지킨다.
 *
 * 문제: 브라우저는 스크롤을 **픽셀로** 보존하는데 이 사이트의 문서 높이는
 * vh에 매여 있다. 창을 세로가 더 큰 모니터로 옮기면(F11·개발자도구 토글·
 * 모바일 주소창 접힘도 같은 경로다) 같은 스크롤값이 더 위쪽 콘텐츠를 가리킨다.
 * 이동량은 **뷰포트 높이 변화의 2.2배**이고 전부 Hero에서 나온다:
 *   Hero `min-h-dvh` 100vh + Hero 핀이 문서에 더하는 120vh = 220%
 * 실측(1440, 900 → 1080): `#work`의 화면 top이 0 → **396**으로 밀렸고 그
 * 396px를 채운 것은 관통으로 **opacity 0이 된 Hero**였다(elementFromPoint로
 * 확인). 그래서 Project를 보고 있었는데 화면이 검게 된다. 900 → 1440이면
 * 1188px이라 화면의 83%가 검정이다. 반대로 작은 모니터로 가면 콘텐츠가 위로
 * 지나갈 뿐이라 검지 않다 — 사용자가 한 방향만 겪은 이유다.
 *
 * **스무더는 무죄다** — 프레임 단위로 재도 `scrollY`와 `#smooth-content`의
 * translateY가 어긋난 프레임이 0개였다. P34 계열(네이티브·렌더 분리)이 아니다.
 *
 * 해법은 픽셀이 아니라 **화면 상단에 있던 요소를 보존**하는 것이다.
 * `flip-route.ts`의 `current + rowTop − anchor`와 같은 식이고 기준점만 다르다.
 *
 * **캡처는 `resize`에서, 복원은 ScrollTrigger의 `refresh`에서 한다.**
 * 처음엔 캡처도 `refreshInit`에 걸었는데 **틀렸다** — 그 시점엔 핀이 이미
 * 되돌려져 있어 좌표가 사용자가 보던 화면과 다르다. 계측으로 잡았다:
 * 900 → 1440에서 잡힌 앵커가 `#work`가 아니라 첫 행이었고 `capturedTop`이
 * −129.29였는데, 이는 **핀 스페이서가 없는 레이아웃**과 정확히 일치한다
 * (1440 + pt 192 + 라벨 91 + mt 128 = 1851, 실측 문서좌표 1850.7).
 * 그 상태를 기준으로 되돌리니 540px을 넘겨 스크롤했다.
 * `resize` 시점은 안전하다 — CSS의 vh는 즉시 반영되지만 ScrollTrigger의
 * refresh는 디바운스돼서, 그때는 아직 **핀이 살아 있는 옛 레이아웃**이다
 * (실측: t=5·t=21 프레임에서 `#work.top`이 여전히 0, 핀까지 갱신된 것은 t=204).
 */

// 핀 **밖**의 콘텐츠만 기준이 될 수 있다 — 핀은 화면 top에 붙박여 있어
// 언제나 top 0이고, 기준으로 쓰면 아무것도 보존하지 못한다.
// 행까지 넣는 이유: 모니터 이동은 폭도 같이 바꾸는 게 보통이고, 그러면
// aspect-video 이미지 높이가 달라져 #work 안에서도 자리가 어긋난다
const CANDIDATES = "#work, [data-row], #contact-spacer";

// "화면 top을 지났다"의 판정 여유. **0으로 자르면 안 된다** — 스크롤은 정확히
// 0을 맞히지 못한다(scrollTo의 소수점, 스무더 lerp, 레이아웃 반올림).
// 실측: 목록 맨 위에 세웠을 때 `#work`의 top이 **+0.000104**여서 `top <= 0`이
// 거짓이 되고 후보가 하나도 안 잡혔다 — 그런데 **그 자리가 정확히 이 버그가
// 터지는 자리다.** 아래 행에 걸쳐 있을 때는 음수인 앞 후보가 대신 잡혀
// 멀쩡히 동작했기 때문에, 이 한 자리만 조용히 안 고쳐졌다.
// 1px이면 소수점은 삼키고 Hero 꼭대기(그때 #work.top은 1980)와는 안 겹친다
const AT_TOP = 1;

export function keepScrollAnchor(selector: string = CANDIDATES) {
  let anchor: { el: HTMLElement; top: number } | undefined;

  // 스크롤 주인이 따로 있는 구간에서는 손대지 않는다. 셋 다 이 레포가 이미
  // 쓰는 표식이다: 스무더 paused = 프리로더 잠금(P16)이거나 Flip 착지의
  // holdSmoother(P35), data-landing/flipping = 라우트 전환 중.
  // 여기서 스크롤을 건드리면 landOnList의 복원과 정면으로 싸운다(P34)
  const busy = () => {
    if (ScrollSmoother.get()?.paused()) return true;
    const flags = document.documentElement.dataset;
    return "landing" in flags || "flipping" in flags;
  };

  // 화면 top을 이미 지나친 후보 중 **마지막 것**이 지금 화면을 채우는 요소다.
  // 하나도 없으면(= 아직 Hero 구간) 앵커를 잡지 않는다 — 스크롤 0에서 앵커를
  // 잡으면 아래 요소를 제자리에 두려다 오히려 Hero 꼭대기에서 밀려난다
  const capture = () => {
    anchor = undefined;
    if (busy()) return;
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const top = el.getBoundingClientRect().top;
      // 기록은 실제 값(소수점 포함)으로 남긴다 — 여유는 판정에만 쓰고,
      // 복원은 그 소수점까지 그대로 되돌려야 1px도 안 밀린다
      if (top <= AT_TOP) anchor = { el, top };
    });
  };

  const restore = () => {
    const at = anchor;
    anchor = undefined;
    if (!at || busy() || !at.el.isConnected) return;

    // 이 시점엔 isRefreshing이 풀려 있어(568행) scrollTop이 네이티브와 렌더를
    // 함께 세팅한다. 그 안에서 isProxyScrolling을 켜 스크럽을 즉시 끝값으로
    // 밀므로 lerp도 생기지 않는다 — '이동'이 아니라 '원래 그 자리였던 것'이 된다
    const smoother = ScrollSmoother.get();
    const current = smoother ? smoother.scrollTop() : window.scrollY;
    const target = gsap.utils.clamp(
      0,
      ScrollTrigger.maxScroll(window),
      current + at.el.getBoundingClientRect().top - at.top,
    );
    // 1px 미만이면 건드리지 않는다 — 폭만 바뀐 리사이즈에서까지 매번 스크롤을
    // 쓰면 스무더를 불필요하게 깨운다
    if (Math.abs(target - current) < 1) return;
    if (smoother) smoother.scrollTop(target);
    else window.scrollTo(0, target);
  };

  // resize는 뷰포트가 바뀌는 모든 경로를 덮는다 — 모니터 이동·창 리사이즈·
  // F11·개발자도구·모바일 주소창. 이 시점에 잡아야 핀이 살아 있는 옛 좌표다.
  // 앵커는 복원에서 비우므로, 리사이즈 없이 도는 refresh(Contact의
  // ResizeObserver·프리로더 해제·Hero의 rAF)는 빈 앵커를 만나 그냥 지나간다
  window.addEventListener("resize", capture);
  ScrollTrigger.addEventListener("refresh", restore);

  return () => {
    window.removeEventListener("resize", capture);
    ScrollTrigger.removeEventListener("refresh", restore);
  };
}
