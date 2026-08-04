"use client";

import type { CSSProperties } from "react";
import type { IconType } from "react-icons";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { SiVelog } from "react-icons/si";
import { links, profile } from "@/data/profile";

// label → 아이콘 매핑 (resume Footer.tsx 패턴 재사용).
// 키를 links의 label 유니온으로 묶어 누락 시 빌드가 깨지게 한다 —
// Record<string, IconType>이면 없는 label이 undefined로 나와 렌더에서 터진다
const linkIcons: Record<(typeof links)[number]["label"], IconType> = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  Blog: SiVelog,
};

/**
 * Contact — ScrollSmoother wrapper 바깥의 리빌 푸터(§5.3).
 * position: fixed는 Phase 5의 isDesktop 분기가 클래스로 부여한다.
 * Phase 1 기본값은 static이라 문서 흐름에 그대로 놓인다(§6.3).
 * 클립보드 복사는 Phase 5 소관이라 여기서는 mailto 링크만 둔다.
 */
export default function Contact() {
  // 중앙 축(§13.5 P18)
  return (
    <footer id="contact" className="px-gutter py-section text-center">
      <p className="font-mono text-meta uppercase text-text-muted">
        GET IN TOUCH
      </p>

      {/* 이메일 자체가 디스플레이 타입 — 권유 문구를 두지 않는다(§13.9).
          --display-char-width 0.73은 이 문자열의 실측 평균 글자폭(em).
          숫자·I·1이 많아 대문자 단어(1.08)보다 좁다 — §13.4의 문자열별 튜닝 */}
      <a
        href={`mailto:${profile.email}`}
        style={{ "--fit-ch": profile.email.length } as CSSProperties}
        className="mt-24 block text-fit-display font-display text-display-section uppercase [--display-char-width:0.73] [overflow-wrap:anywhere] hover:text-accent hover:underline hover:underline-offset-[0.12em] active:opacity-70"
      >
        {profile.email}
      </a>

      <ul className="mt-24 flex flex-wrap justify-center gap-x-10 gap-y-6">
        {links.map((link) => {
          const Icon = linkIcons[link.label];
          return (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 font-mono text-meta uppercase text-text-muted hover:text-accent hover:underline hover:underline-offset-4 active:opacity-70"
              >
                <Icon aria-hidden />
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
