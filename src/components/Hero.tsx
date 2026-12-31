import { preload } from "react-dom";
import desktopDark from "@/assets/hero-desktop-dark.webp";
import desktopLight from "@/assets/hero-desktop-light.webp";
import mobileDark from "@/assets/hero-mobile-dark.webp";
import mobileLight from "@/assets/hero-mobile-light.webp";
import tabletDark from "@/assets/hero-tablet-dark.webp";
import tabletLight from "@/assets/hero-tablet-light.webp";
import { profile } from "@/data/profile";
import EditorialLink from "./EditorialLink";
import styles from "./Hero.module.css";

// CSS 배경 사진은 CSS를 읽은 뒤에야 요청돼 느린 회선에서 LCP가 0.8초 → 4초로 늘었다.
// HTML의 <link rel="preload">로 바로 받게 한다. 테마는 스크립트가 정해 미리 알 수 없으므로
// 시스템 설정(prefers-color-scheme)으로 고른다. 저장한 테마가 시스템과 다르면 사진을
// 한 장 더 받는다. 폭 구간은 Hero.module.css와 같아야 한다
const PRELOADS = [
  [mobileLight, mobileDark, "(width < 768px)"],
  [tabletLight, tabletDark, "(768px <= width < 1329px)"],
  [desktopLight, desktopDark, "(width >= 1329px)"],
] as const;

export default function Hero() {
  for (const [light, dark, width] of PRELOADS) {
    preload(light.src, {
      as: "image",
      fetchPriority: "high",
      media: `${width} and (prefers-color-scheme: light)`,
    });
    preload(dark.src, {
      as: "image",
      fetchPriority: "high",
      media: `${width} and (prefers-color-scheme: dark)`,
    });
  }
  // 인물 사진은 CSS 배경이다. 테마와 화면 폭에 맞는 사진만 쓰게 하려는 선택이다
  return (
    <section aria-labelledby="hero-title" className={`web-fit wrap ${styles.hero}`}>
      <div className={styles.stage}>
        <p className={`${styles.identity} text-web-small font-medium text-text-muted`}>
          {profile.name} · {profile.role}
        </p>
        {/* 두 줄이 블록이라 공백이 없으면 검색엔진과 스크린리더가 붙여 읽는다 */}
        <h1 id="hero-title" lang="en" className={styles.title}>
          <span>
            <span className={styles.line}>From problem</span>
          </span>{" "}
          <span className={styles.second}>
            <span className={styles.line}>
              to product
              <span aria-hidden className="text-accent">
                .
              </span>
            </span>
          </span>
        </h1>
        <div className={styles.copy}>
          <p className={styles.slogan}>
            {profile.slogan[0]}
            <br />
            {profile.slogan[1]}
          </p>
          <p className="mb-6 max-w-(--web-hero-copy-max) text-web-body text-text-muted">{profile.positioning}</p>
          <EditorialLink fluid href="#project">프로젝트 보기</EditorialLink>
        </div>
        {/* 사진을 AI로 보정했음을 밝힌다. 사진의 빈 배경(오른쪽 위)에 둬 얼굴·옷과 겹치지 않게 한다 */}
        <p className={`${styles.credit} text-caption text-text-muted`}>
          AI 보정 이미지
        </p>
      </div>
      {/* 768px 미만에서 글 아래 남은 높이를 채우는 사진 띠. 그 이상은 section 배경을 쓴다 */}
      <div className={styles.band} aria-hidden="true" />
    </section>
  );
}
