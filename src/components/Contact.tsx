"use client";

import { useRef, useState } from "react";
import type { IconType } from "react-icons";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiVelog } from "react-icons/si";
import { gsap, useGSAP, Observer, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import AccentLink, { wireUnderlines } from "@/components/AccentLink";
import { Button, buttonVariants } from "@/components/ui/button";
import { availability, links, profile, resumeUrl } from "@/data/profile";

// label → 아이콘 매핑 (resume Footer.tsx 패턴 재사용).
// 키를 links의 label 유니온으로 묶어 누락 시 빌드가 깨지게 한다 —
// Record<string, IconType>이면 없는 label이 undefined로 나와 렌더에서 터진다
const linkIcons: Record<(typeof links)[number]["label"], IconType> = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  Blog: SiVelog,
  // 이력서는 여기 없다 — 링크 목록이 아니라 CTA 줄의 버튼으로 승격했다(profile.ts)
};

// 마그네틱 사양(§6.3) — 반경 안에서만 따라가고 반경 끝에서 최대 12px 밀린다.
// 거리는 시간이 아니라 공간 상수라 lib/gsap.ts의 DUR에 두지 않는다
const MAGNET_RADIUS = 120;
const MAGNET_PULL = 12;

/**
 * Contact — ScrollSmoother wrapper 바깥의 리빌 푸터(§5.3, §6.3).
 * position: fixed는 SmoothScroll의 isDesktop 분기가 클래스로 부여한다.
 * CSS 기본값은 static이라 모바일·reduced에서는 문서 흐름에 그대로 놓인다.
 *
 * **이메일 주소를 화면에 렌더하지 않는다(2026-08-10, 사용자 요청 —
 * 레퍼런스 manishkr.xyz).** 예전에는 주소 자체가 이 섹션의 디스플레이
 * 타이포였고, 그 한 줄이 `.text-fit-display`·SplitText 마스크·글자폭 실측
 * 상수(`--fit-ch`·`--display-char-width`)를 전부 끌고 다녔다 — 소문자
 * 디센더가 마스크에 잘리던 버그의 뿌리도 거기였다. 주소를 빼면서 그 계보가
 * 통째로 사라졌다. **되살리려면 §13.4의 실측부터 다시 해야 한다.**
 */
export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  // 배지 되돌림 예약. 연타하면 앞선 예약이 새 배지를 조기에 걷는다
  const badgeReset = useRef<GSAPTween | null>(null);
  // idle | copied | failed — 실패를 조용히 삼키면 안 된다(아래 참조)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  function copyEmail() {
    const flash = (next: "copied" | "failed") => {
      setStatus(next);
      badgeReset.current?.kill();
      badgeReset.current = gsap.delayedCall(DUR.copyFeedback, () =>
        setStatus("idle"),
      );
    };

    navigator.clipboard.writeText(profile.email).then(
      () => flash("copied"),
      // **실패를 반드시 표시한다.** 클립보드는 비보안 컨텍스트(HTTP)·권한
      // 거부에서 거절되는데, 예전에는 주소가 화면에 있어 조용히 삼켜도
      // 사용자가 직접 긁어 갈 수 있었다. 지금은 주소도 mailto 폴백도 없어
      // (사용자 판단, 2026-08-10) 이 버튼이 유일한 경로다 — 아무 반응이
      // 없으면 사용자는 버튼이 고장 났는지 복사가 됐는지 알 수 없다.
      // 라벨만 바꾸므로 주소는 여전히 노출되지 않는다
      () => flash("failed"),
    );
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        // reduced — 마크업이 이미 최종 상태다(K10). 밑줄도 CSS 기본값(미표시)로 남는다
        if (!el || ctx.conditions?.reduced) return;

        const listeners = new AbortController();
        wireUnderlines(el, listeners.signal);

        // 데스크톱만 푸터가 fixed고, 커튼이 걷히는 구간이 곧 스페이서다(§6.3).
        // 모바일은 문서 흐름이라 푸터 자신이 트리거다 — 스페이서는 높이가 0이다
        const spacer = ctx.conditions?.isDesktop
          ? document.querySelector<HTMLElement>("#contact-spacer")
          : null;
        const trigger = spacer ?? el;

        if (spacer) {
          // 드리프트 — 고정 요소가 완전히 정지해 보이면 "멈춘 것"으로 읽힌다.
          // fromTo인 이유는 CLAUDE.md 핵심 원칙 참조(refresh가 from의 중간값을 굳힌다)
          gsap.fromTo(
            el,
            { y: 64 },
            {
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: spacer,
                start: "top bottom",
                end: "bottom bottom",
                scrub: true,
              },
            },
          );
        }

        // 마그네틱 버튼 — 따라갈 커서가 있는 기기 전용(§6.3)
        let magnet: Observer | undefined;
        const button = copyButton.current;
        if (ctx.conditions?.finePointer && button) {
          const moveX = gsap.quickTo(button, "x", {
            duration: DUR.base,
            ease: EASE.settle,
          });
          const moveY = gsap.quickTo(button, "y", {
            duration: DUR.base,
            ease: EASE.settle,
          });

          magnet = Observer.create({
            target: window,
            type: "pointer",
            onMove: (self) => {
              const box = button.getBoundingClientRect();
              // 지금 걸린 변위를 빼고 잰다 — rect는 transform을 포함하므로
              // 그대로 쓰면 버튼이 자기 이동량을 되먹어 커서에서 계속 달아난다
              const restX =
                box.left +
                box.width / 2 -
                (gsap.getProperty(button, "x") as number);
              const restY =
                box.top +
                box.height / 2 -
                (gsap.getProperty(button, "y") as number);
              const dx = (self.x ?? 0) - restX;
              const dy = (self.y ?? 0) - restY;

              if (Math.hypot(dx, dy) > MAGNET_RADIUS) {
                moveX(0);
                moveY(0);
                return;
              }
              // 반경 끝에서 정확히 MAGNET_PULL만큼 밀린다
              moveX((dx * MAGNET_PULL) / MAGNET_RADIUS);
              moveY((dy * MAGNET_PULL) / MAGNET_RADIUS);
            },
          });
        }

        // 섹션 진입 — 라벨 → CTA 줄 → 링크가 차례로 올라온다. 예전에는 이메일
        // 한 줄만 연출을 갖고 나머지는 그냥 켜져 있었다.
        // **`autoAlpha`가 아니라 `opacity`다**: CTA·링크 줄에 포커스 가능한
        // 자손이 있는데 autoAlpha는 visibility:hidden을 함께 걸어 탭 순서에서
        // 빼버린다(핵심 원칙). 대신 focusin에서 진입을 즉시 끝낸다.
        // **폰트를 기다리지 않는다** — 글자를 쪼개거나 재지 않아 K6와 무관하다
        const revealItems = el.querySelectorAll("[data-reveal]");
        let intro: GSAPTimeline | undefined;

        if (revealItems.length) {
          intro = gsap.timeline({
            scrollTrigger: {
              trigger,
              // 고정 푸터는 커튼 뒤에서 위부터 드러난다 — 스페이서가 뷰포트
              // 70%에 닿을 때면 라벨이 막 나올 참이라 연출이 헛돌지 않는다.
              // 문서 흐름인 모바일은 평소 진입선을 쓴다
              start: spacer ? "top 70%" : "top 85%",
              once: true,
            },
          });
          intro.fromTo(
            revealItems,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: DUR.base,
              ease: EASE.settle,
              stagger: STAGGER.line,
            },
          );

          el.addEventListener("focusin", () => intro?.progress(1), {
            signal: listeners.signal,
          });
        }

        return () => {
          listeners.abort();
          magnet?.kill();
          intro?.scrollTrigger?.kill();
          intro?.kill();
        };
      });

      // 배지 예약은 useGSAP 스코프 밖(클릭 핸들러)에서 걸려 mm이 모른다 —
      // COPY 직후 Flip으로 이탈하면 언마운트된 뒤에 setCopied가 돈다
      return () => {
        badgeReset.current?.kill();
        mm.revert();
      };
    },
    { scope: root },
  );

  // 좌측 축 — Hero까지 좌측으로 통일해 세 섹션이 한 축에 선다(레퍼런스
  // brandonbartram.dev와 같은 구성).
  // max-w-content는 #work와 같은 값이어야 한다 — 안 걸면 1920px을 넘는 화면에서
  // #work만 중앙 정렬되어 좌측 축이 갈린다
  return (
    <footer
      id="contact"
      ref={root}
      // lg 이상에서 2열이다. 좌측은 '할 일'(라벨·버튼·링크), 우측은 '판단할
      // 정보'(availability)라 읽는 사람이 자기 쪽을 고를 수 있다.
      // **컬럼 비는 auto_1fr이다.** 1fr_auto로 두면 좌측이 남는 폭을 다 먹어
      // 우측이 화면 끝까지 밀리고, 좌측 덩어리(라벨 ~280px)와 600px 넘게
      // 떨어져 두 블록이 따로 논다(실측 1440에서 937px + 288px). auto면 좌측이
      // 자기 내용만큼만 차지해 우측이 바로 옆에 서고 한 화면으로 읽힌다.
      // 1fr_1fr로 반씩 나누는 것도 안 된다 — 네 줄짜리 텍스트가 넓은 칸에서 흩어진다.
      // 좁은 화면은 1열이고 DOM 순서가 그대로 읽힌다(라벨 → CTA → 정보 → 링크):
      // '누를 것 → 판단 → 다른 경로' 순서라 order 유틸이 필요 없다
      className="mx-auto grid max-w-content px-gutter pt-section pb-section-end lg:grid-cols-[auto_1fr] lg:items-start lg:gap-x-16"
    >
      {/* 섹션 이름표 규격은 #work와 같다 — meta·muted는 눈에 안 걸려 한 단 키우고
          accent로 칠한다(§13.3: text-*는 자간·굵기까지 한 묶음이라 되돌린다).
          **이메일이 빠진 지금은 이 줄이 섹션의 유일한 디스플레이 타이포다** —
          크기를 더 줄이면 Contact만 위계가 주저앉는다.
          잉크 정렬(P33). C의 사이드베어링은 P와 달라 0.058em이다 — 값이 갈리는 건
          글자마다 셀 안 여백이 다르기 때문이고, 문구를 바꾸면 다시 잰다.
          --text-scale 0.80은 #work의 PROJECT 라벨과 **같은 값이어야 한다** */}
      {/* h2다(2026-08-10, SEO) — #work의 PROJECT 라벨과 같은 계층이어야 한다.
          data-reveal은 그대로라 진입 스태거가 그대로 잡는다 */}
      <h2
        data-reveal
        className="-ml-[0.058em] font-mono text-display-section font-medium uppercase tracking-normal text-accent [--text-scale:0.80] lg:col-start-1"
      >
        CONTACT
      </h2>

      {/* CTA — 주소를 렌더하지 않고 버튼이 클립보드에 넣는다(§6.3).
          aria-live로 라벨 교체를 스크린리더에도 알린다.
          variant accent는 원색 채움이 아니라 **틴트**라 §13.8을 지킨다. 이 섹션의
          정적 accent는 CONTACT 라벨과 이 버튼 둘뿐이다(예산 3개 이내).

          **래퍼 div를 없애면 안 된다.** 진입이 `y`를 애니메이트하는데 버튼에는
          마그네틱이 같은 `y`를 quickTo로 잡고 있어, `data-reveal`을 버튼에 직접
          걸면 둘이 같은 속성을 다툰다(Hero STACK이 래퍼를 둔 것과 같은 이유).
          **mailto 폴백은 사용자 판단으로 제거했다(2026-08-10)** — 그래서
          클립보드 실패를 라벨로 표시한다(위 copyEmail 참조) */}
      <div
        data-reveal
        className="mt-16 flex flex-wrap items-center gap-4 lg:col-start-1"
      >
        <Button
          ref={copyButton}
          type="button"
          variant="accent"
          onClick={copyEmail}
          aria-live="polite"
        >
          {status === "copied"
            ? "COPIED"
            : status === "failed"
              ? "COPY FAILED"
              : "COPY EMAIL"}
        </Button>
        {/* 이력서는 목록이 아니라 여기 선다 — 채용 담당자에게 PDF는 링크가 아니라
            받아 가야 하는 서류다. **`<a>`에는 Button이 아니라 buttonVariants()를
            건다**(shadcn 링크 규약, 핵심 원칙). variant는 outline이어야 한다:
            같은 줄에 accent 버튼이 이미 있어 §13.8 예산(라벨 + COPY = 2)을
            더 쓰면 안 된다 — outline은 그 줄의 짝으로 정의된 규격이다 */}
        <a
          href={resumeUrl}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "outline" })}
        >
          RESUME (PDF)
        </a>
      </div>

      {/* 채용 정보(profile.ts). 제목도 구분선도 없다(사용자 판단, 2026-08-10) —
          네 줄의 term 열 자체가 이미 라벨 노릇을 해서 위에 제목을 또 얹으면
          같은 말이 두 번이 된다.
          **lg에서 `row-span-3` + `self-end`가 한 쌍이다**(2026-08-10, 사용자 요청).
          좌측 세 덩어리(라벨·CTA·링크 목록) 전체에 걸친 뒤 하단에 붙어야 이
          블록의 바닥이 **링크 목록 바닥과 같은 선**에 선다. 둘 중 하나만 쓰면
          어긋난다: span 없이 self-end면 1행(라벨 행) 안에서만 내려가 라벨 바닥에
          맞고, self-end 없이 span만 주면 세 행 상단에 그대로 남는다.
          **좌측에 덩어리를 더하거나 빼면 이 숫자를 함께 고친다** — span이 행 수와
          어긋나면 바닥이 엉뚱한 요소에 맞춰진다 */}
      <dl
        data-reveal
        className="mt-16 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-meta lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:max-w-[42ch] lg:self-end"
      >
        {availability.map((item) => (
          <div key={item.term} className="col-span-2 grid grid-cols-subgrid">
            <dt className="whitespace-nowrap text-text-muted">{item.term}</dt>
            <dd className="m-0 text-text">{item.desc}</dd>
          </div>
        ))}
      </dl>

      <ul
        data-reveal
        className="mt-24 flex flex-wrap gap-x-10 gap-y-6 lg:col-start-1"
      >
        {links.map((link) => {
          const Icon = linkIcons[link.label];
          return (
            <li key={link.label}>
              <AccentLink href={link.href} external>
                <Icon aria-hidden />
                {link.label}
              </AccentLink>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
