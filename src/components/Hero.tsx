import Image from "next/image";
import bridge from "@/assets/hero-bridge.webp";
import { profile } from "@/data/profile";
import EditorialLink from "./EditorialLink";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="wrap">
      <div className={styles.stage}>
        <p className={`${styles.identity} font-medium text-text-muted`}>
          {profile.name} · {profile.role}
        </p>
        {/* 두 줄이 블록이라 공백이 없으면 검색엔진과 스크린리더가 붙여 읽는다 */}
        <h1 id="hero-title" lang="en" className={styles.title}>
          <span>From problem</span>{" "}
          <span className={`${styles.second} ${styles.crossing}`}>to product.</span>
        </h1>
        <figure className={styles.figure}>
          <div className={styles.photo}>
            {/* 세로로 긴 틀에 가로 사진을 채워 틀보다 넓게 그려진다. sizes는 그 폭이다 */}
            <Image
              src={bridge}
              alt="두 돌 블록 사이의 틈을 투명한 주황색 판이 다리처럼 잇는 모습"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1329px) 72vw, (min-width: 768px) 95vw, 130vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-caption text-text-muted">
            개념 이미지 · AI 생성
          </figcaption>
        </figure>
        <div className={styles.copy}>
          <p className={styles.slogan}>
            {profile.slogan[0]}
            <br />
            {profile.slogan[1]}
          </p>
          <p className="mb-6 max-w-90 text-text-muted">{profile.positioning}</p>
          <EditorialLink href="#work">작업 보기</EditorialLink>
        </div>
      </div>
    </section>
  );
}
