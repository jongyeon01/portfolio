"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { IconType } from "react-icons";
import { FaFileLines, FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiVelog } from "react-icons/si";
import {
  gsap,
  useGSAP,
  SplitText,
  Observer,
  MQ,
  DUR,
  EASE,
  STAGGER,
} from "@/lib/gsap";
import AccentLink, { Underline, wireUnderlines } from "@/components/AccentLink";
import { Button } from "@/components/ui/button";
import { links, profile } from "@/data/profile";

// label → 아이콘 매핑 (resume Footer.tsx 패턴 재사용).
// 키를 links의 label 유니온으로 묶어 누락 시 빌드가 깨지게 한다 —
// Record<string, IconType>이면 없는 label이 undefined로 나와 렌더에서 터진다
const linkIcons: Record<(typeof links)[number]["label"], IconType> = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  Blog: SiVelog,
  // 이력서는 브랜드 마크가 없다. 같은 줄의 셋이 전부 '채워진' 글리프라
  // 아웃라인 계열(Fi*·FaReg*)을 섞으면 획 두께가 저 혼자 얇아 튄다 —
  // 같은 fa6의 solid를 쓴다
  Resume: FaFileLines,
};

// 마그네틱 사양(§6.3) — 반경 안에서만 따라가고 반경 끝에서 최대 12px 밀린다.
// 거리는 시간이 아니라 공간 상수라 lib/gsap.ts의 DUR에 두지 않는다
const MAGNET_RADIUS = 120;
const MAGNET_PULL = 12;

/**
 * Contact — ScrollSmoother wrapper 바깥의 리빌 푸터(§5.3, §6.3).
 * position: fixed는 SmoothScroll의 isDesktop 분기가 클래스로 부여한다.
 * CSS 기본값은 static이라 모바일·reduced에서는 문서 흐름에 그대로 놓인다.
 */
export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const email = useRef<HTMLAnchorElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  // 배지 되돌림 예약. 연타하면 앞선 예약이 새 배지를 조기에 걷는다
  const badgeReset = useRef<GSAPTween | null>(null);
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard.writeText(profile.email).then(
      () => {
        setCopied(true);
        badgeReset.current?.kill();
        badgeReset.current = gsap.delayedCall(DUR.copyFeedback, () =>
          setCopied(false),
        );
      },
      // 비보안 컨텍스트·권한 거부로 실패하면 배지를 띄우지 않는다 —
      // 이메일은 화면에 그대로 있어 직접 선택하거나 mailto로 갈 수 있다
      () => {},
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

        // 웹폰트가 정착한 뒤에 쪼갠다 — 폴백 폰트로 재면 줄바꿈이 어긋난다(K6).
        // 이 시점에 만든 트윈은 matchMedia 컨텍스트가 못 잡으므로 직접 걷는다
        let cancelled = false;
        let split: SplitText | undefined;
        let intro: GSAPTimeline | undefined;

        document.fonts.ready.then(() => {
          if (cancelled || !email.current) return;

          // 이메일에는 공백이 없어 words가 하나다 — 통짜 마스크 리빌로 떨어진다.
          // 문구가 여러 단어로 바뀌면 STAGGER.line이 그대로 시차를 낸다
          split = SplitText.create(email.current, {
            type: "words",
            mask: "words",
          });

          intro = gsap
            .timeline({
              scrollTrigger: {
                trigger,
                // 고정 푸터는 커튼 뒤에서 위부터 드러난다 — 스페이서가 뷰포트
                // 70%에 닿을 때면 이메일 줄이 막 나올 참이라 연출이 헛돌지 않는다.
                // 문서 흐름인 모바일은 평소 진입선을 쓴다
                start: spacer ? "top 70%" : "top 85%",
                once: true,
              },
            })
            .fromTo(
              split.words,
              { yPercent: 100 },
              {
                yPercent: 0,
                duration: DUR.base,
                ease: EASE.settle,
                stagger: STAGGER.line,
              },
            );
        });

        return () => {
          cancelled = true;
          listeners.abort();
          magnet?.kill();
          intro?.scrollTrigger?.kill();
          intro?.kill();
          split?.revert();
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
  // brandonbartram.dev와 같은 구성). 이메일은 거터를 가득 채우는 전폭이라
  // 정렬의 영향을 받지 않는다.
  // max-w-content는 #work와 같은 값이어야 한다 — 안 걸면 1920px을 넘는 화면에서
  // #work만 중앙 정렬되어 좌측 축이 갈린다. 예전엔 이메일이 100vw로 크기를
  // 역산해 컨테이너를 씌우면 글자가 넘쳤지만, 지금은 .text-fit-display가
  // min(100vw, --container-content)를 쓴다(globals.css)
  return (
    <footer
      id="contact"
      ref={root}
      className="mx-auto max-w-content px-gutter pt-section pb-section-end"
    >
      {/* 섹션 이름표 규격은 #work와 같다 — meta·muted는 눈에 안 걸려 한 단 키우고
          accent로 칠한다(§13.3: text-*는 자간·굵기까지 한 묶음이라 되돌린다) */}
      {/* 잉크 정렬(P33). C의 사이드베어링은 P와 달라 0.058em이다 — 값이 갈리는 건
          글자마다 셀 안 여백이 다르기 때문이고, 문구를 바꾸면 다시 잰다 */}
      <p className="-ml-[0.058em] font-mono text-display-section font-medium uppercase tracking-normal text-accent">
        CONTACT
      </p>

      {/* 이메일 자체가 디스플레이 타입 — 권유 문구를 두지 않는다(§13.9).
          --display-char-width 0.73은 이 문자열의 실측 평균 글자폭(em).
          숫자·I·1이 많아 대문자 단어(1.08)보다 좁다 — §13.4의 문자열별 튜닝.
          **크기를 줄일 때는 char-width가 아니라 --display-fill을 건드린다**
          (§13.4): 실측폭에 손대면 문자열별 튜닝값이 뜻을 잃는다. 사용자 요청으로
          4px씩 두 단계 줄였고 0.90이 그 값이다 — 1440 기준 79.7 → 75.7 → 71.7px.
          유동 스케일이라 폭마다 감소량이 비례한다(1920에서는 106.6 → 96.0) —
          기준 폭은 이 레포가 내내 쓰는 1440이다. 375·390에서는 원래 clamp
          하한(1.5rem)이 계산을 눌러 24px이라 이 값이 아무 영향도 주지 않는다
          (실측 전후 동일). 더 줄이면 라벨(100.8px)과의 격차가 커진다 —
          이름표가 주역보다 커지는 지점을 넘지 않게 본다.
          밑줄은 AccentLink의 2px SVG가 아니라 글자 크기에 비례하는
          text-decoration이 맞다 — 15rem 텍스트에 2px 실선은 티가 나지 않는다 */}
      <a
        ref={email}
        href={`mailto:${profile.email}`}
        style={{ "--fit-ch": profile.email.length } as CSSProperties}
        className="mt-24 block text-fit-display font-display text-display-section uppercase [--display-char-width:0.73] [--display-fill:0.90] [font-variant-numeric:lining-nums] [overflow-wrap:anywhere] hover:text-accent hover:underline hover:underline-offset-[0.12em] active:opacity-70"
      >
        {profile.email}
      </a>

      {/* 복사 피드백(§6.3). mailto가 열리지 않는 환경에서도 주소를 가져갈 수 있다.
          aria-live로 라벨 교체를 스크린리더에도 알린다.

          밑줄을 링크와 공유하는 이유: 이 규격(mono·meta·muted)은 아래 링크 목록과
          같아서, 밑줄이 없으면 정지 상태에서 라벨과 구분되지 않는다. 데스크톱은
          마그네틱 추종이 어포던스를 대신하지만 터치에는 그 신호가 없다.
          accent 채움이 아니라 밑줄이라 §13.8을 위반하지 않는다 */}
      <Button
        ref={copyButton}
        type="button"
        variant="bare"
        size="none"
        onClick={copyEmail}
        aria-live="polite"
        data-underline-link
        className="relative mt-10 inline-block"
      >
        {copied ? "COPIED" : "COPY"}
        <Underline />
      </Button>

      <ul className="mt-24 flex flex-wrap gap-x-10 gap-y-6">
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
