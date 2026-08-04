"use client";

import Image from "next/image";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FiArrowLeft, FiExternalLink } from "react-icons/fi";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/data/projects";

// label → 아이콘 매핑. 키를 Project["links"]의 label 유니온으로 묶어
// 누락 시 렌더에서 터지지 않고 빌드가 깨지게 한다 (Contact.tsx와 같은 패턴)
const linkIcons: Record<Project["links"][number]["label"], IconType> = {
  Live: FiExternalLink,
  Repository: FaGithub,
};

/**
 * ProjectDetail — /projects/[slug]의 본문 (§6.4).
 * ScrollSmoother wrapper도 프리로더도 없다: 상세까지 물리면 라우트 전환마다
 * wrapper를 재생성해야 하고(§5.2 함정 5), 프리로더의 진행률 대상(썸네일 전체)은
 * 이 화면과 무관하다(§4).
 *
 * 히어로 이미지는 Phase 4에서 메인 Flip 클론이 안착하는 자리라
 * 첫 페인트에 최종 위치·크기로 있어야 한다(§6.2).
 */
export default function ProjectDetail({ project }: { project: Project }) {
  const period = `${project.period.start} – ${project.period.end ?? "현재"}`;

  // 중앙 축(§13.5 P18) — 폭 제한 블록은 mx-auto로 함께 가운데 온다
  return (
    <main className="px-gutter py-section text-center">
      <Image
        src={project.thumbnail}
        alt={project.title}
        width={1600}
        height={900}
        unoptimized
        priority
        className="aspect-video w-full object-cover"
      />

      <div className="mt-10 border-t border-border pt-10">
        <p className="font-mono text-meta uppercase text-text-muted">
          {[period, project.role, ...project.stack].join(" · ")}
        </p>
        <h1 className="mt-6 font-display text-display-section uppercase">
          {project.title}
        </h1>
        <p className="mt-10 mx-auto max-w-[52ch] text-lead text-text-muted">
          {project.overview}
        </p>
      </div>

      <div className="mt-24 mx-auto max-w-[62ch]">
        {project.body.map((paragraph) => (
          <p key={paragraph} className="mt-10 text-body text-text-muted">
            {paragraph}
          </p>
        ))}
      </div>

      <ul className="mt-24 flex flex-wrap justify-center gap-2">
        {project.stack.map((tag) => (
          <li
            key={tag}
            className="rounded-[5px] border border-accent/25 bg-accent/[0.07] px-2 py-1 font-mono text-micro uppercase"
          >
            {tag}
          </li>
        ))}
      </ul>

      <ul className="mt-16 flex flex-wrap justify-center gap-x-10 gap-y-6">
        {project.links.map((link) => {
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

      {/* router.back()이 아니라 링크 — 상세로 직접 진입한 방문자에게
          back()은 사이트 밖으로 나간다(§6.4) */}
      <Link
        href="/#work"
        className="mt-24 mx-auto flex w-fit items-center gap-2 font-mono text-meta uppercase text-text-muted hover:text-accent hover:underline hover:underline-offset-4 active:opacity-70"
      >
        <FiArrowLeft aria-hidden />
        WORK
      </Link>
    </main>
  );
}
