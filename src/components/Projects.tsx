"use client";

import Image from "next/image";
import { projects } from "@/data/projects";

// projects[0]이 featured, 나머지는 컴팩트 행(§13.6)
const [featured, ...rest] = projects;

// 메타 줄 — `연도 · 역할 · 스택` 플레인 라벨. 일련번호는 두지 않는다(§13.1)
const metaLine = (parts: string[]) => parts.join(" · ");

/**
 * Projects — 세로 스택 하나. 수평 트랙 없음.
 * Phase 1은 애니메이션 0이라 이미지 opacity·hover 상태를 CSS로만 준다.
 * 케이스 스터디 전개(Flip)와 진행 게이지·위치 카운터는 Phase 4 소관이다.
 */
export default function Projects() {
  return (
    <section id="work" className="px-gutter py-section">
      {/* SELECTED WORK는 n=1에서 거짓이 된다 — WORK만 쓴다(§13.6) */}
      <p className="font-mono text-meta uppercase text-text-muted">WORK</p>

      <article className="mt-24">
        <Image
          src={featured.thumbnail}
          alt={featured.title}
          width={1600}
          height={900}
          unoptimized
          priority
          className="aspect-video w-full object-cover opacity-85"
        />

        <div className="mt-10 border-t border-border pt-10">
          <p className="font-mono text-meta uppercase text-text-muted">
            {metaLine([featured.year, featured.role, ...featured.stack])}
          </p>
          <h2 className="mt-6 font-display text-display-item uppercase">
            {featured.title}
          </h2>
          <p className="mt-6 max-w-[52ch] text-lead text-text-muted">
            {featured.description}
          </p>
          <ul className="mt-10 flex flex-wrap gap-2">
            {featured.stack.map((tag) => (
              <li
                key={tag}
                className="rounded-[5px] border border-accent/25 bg-accent/[0.07] px-2 py-1 font-mono text-micro uppercase"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </article>

      {rest.map((project) => (
        <article
          key={project.slug}
          className="mt-16 flex flex-col gap-6 border-t border-border pt-10 sm:flex-row sm:gap-10"
        >
          <Image
            src={project.thumbnail}
            alt={project.title}
            width={1600}
            height={900}
            unoptimized
            className="aspect-video w-full shrink-0 object-cover opacity-85 sm:w-50"
          />
          <div>
            <p className="font-mono text-meta uppercase text-text-muted">
              {metaLine([project.year, project.role])}
            </p>
            <h3 className="mt-4 font-display text-display-item uppercase">
              {project.title}
            </h3>
            <p className="mt-4 max-w-[62ch] text-body text-text-muted">
              {project.description}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
