"use client";

import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";

/**
 * Projects — 균일한 세로 목록 하나. featured / 컴팩트 2단 구성은 R8로 폐기됐다:
 * 메인이 기간·이름·대표 이미지만 노출하면 표시 항목이 같아져 크기 차이만 남는다(§13.6).
 * 나머지 정보는 전부 상세 페이지(§6.4)로 간다.
 *
 * Phase 1-R8은 애니메이션 0이라 hover 상태를 CSS로만 준다.
 * 등장 트리거·진행 게이지·위치 카운터·Flip 라우트 전환은 Phase 4 소관이다.
 */
export default function Projects() {
  // 중앙 축(§13.5 P18) — 섹션에서 한 번 주고 자식은 상속받는다
  return (
    <section id="work" className="px-gutter py-section text-center">
      {/* SELECTED WORK는 n=1에서 거짓이 된다 — WORK만 쓴다(§13.6) */}
      <p className="font-mono text-meta uppercase text-text-muted">WORK</p>

      <ul className="mt-24">
        {projects.map((project) => (
          <li key={project.slug}>
            {/* 행 전체가 링크 — 어디를 눌러도 상세로 간다(§13.6).
                Tailwind의 hover:는 (hover:hover)로 게이트되므로 터치 기기에서
                탭에 걸리지 않는다(§13.7) */}
            <Link
              href={`/projects/${project.slug}`}
              className="group mt-16 block border-t border-border pt-10 first:mt-0"
            >
              <Image
                src={project.thumbnail}
                alt={project.title}
                width={1600}
                height={900}
                unoptimized
                className="aspect-video w-full object-cover opacity-85 group-hover:opacity-100"
              />
              <p className="mt-10 font-mono text-meta uppercase text-text-muted group-hover:text-text">
                {`${project.period.start} – ${project.period.end ?? "현재"}`}
              </p>
              <h2 className="mt-4 font-display text-display-item uppercase group-hover:text-accent">
                {project.title}
              </h2>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
