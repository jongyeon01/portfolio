import Image from "next/image";
import { projects } from "@/data/projects";
import ChapterHead from "./ChapterHead";
import EditorialLink from "./EditorialLink";
import Metrics from "./Metrics";
import { OPEN, PHOTO_SIZES, PhotoTransition } from "./ProjectTransition";
import SignalLine from "./SignalLine";

export default function Project() {
  return (
    <section id="project" className="border-t border-line py-section">
      <div className="wrap">
        <ChapterHead title="Project">
          스스로 발견한 문제를 제품으로 만들고 검증한 기록입니다.
        </ChapterHead>
        <div className="grid gap-section">
          {projects.map((project, i) => {
            // 데스크톱에서만 짝수 번째의 사진과 글이 자리를 바꾼다
            const flipped = i % 2 === 1;
            // 데스크톱의 사진과 글 사이는 space-24로 고정한다. 글의 열을 건드리지 않으려고
            // 사진 폭에서 거터를 뺀 나머지를 줄인다
            return (
              <article
                key={project.slug}
                id={project.slug}
                className="site-grid scroll-mt-group items-center gap-y-6"
              >
                <PhotoTransition slug={project.slug}>
                  <Image
                    src={project.thumbnail.src}
                    alt={project.thumbnail.alt}
                    sizes={PHOTO_SIZES}
                    className={`col-span-full h-auto w-full md:col-span-4 lg:col-span-8 lg:row-start-1 lg:w-[calc(100%-(var(--bankan-space-24)-var(--bankan-grid-gutter)))] ${flipped ? "lg:col-start-5 lg:justify-self-end" : ""}`}
                  />
                </PhotoTransition>
                <div
                  className={`relative col-span-full min-w-0 pl-4 md:col-span-4 md:pl-6 lg:col-span-4 lg:row-start-1 ${
                    flipped
                      ? "lg:col-start-1 lg:pr-8 lg:pl-0"
                      : "lg:col-start-9 lg:pl-8"
                  }`}
                >
                  <SignalLine
                    className={flipped ? "left-0 lg:right-0 lg:left-auto" : "left-0"}
                  />
                  <h3 className="mb-4 font-semibold tracking-[-0.055em] text-web-name">
                    {project.title}
                    <span aria-hidden className="text-accent">
                      .
                    </span>
                  </h3>
                  <p className="mb-4 font-mono text-web-caption text-text-muted">
                    {project.period} · {project.role}
                  </p>
                  <p className="mb-6 max-w-desc text-web-lead">{project.summary}</p>
                  <Metrics
                    metrics={project.metrics}
                    verdict={project.verdict}
                  />
                  <div className="mt-group flex flex-wrap gap-4">
                    <EditorialLink
                      fluid
                      href={`/projects/${project.slug}`}
                      transitionTypes={OPEN}
                      label={`${project.title} 상세 보기`}
                    >
                      상세 보기
                    </EditorialLink>
                    <EditorialLink
                      fluid
                      href={project.repositoryUrl}
                      label={`${project.title} 저장소`}
                    >
                      저장소
                    </EditorialLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-caption text-text-muted">
          프로젝트마다 측정 기간과 지표가 달라 수치를 서로 비교할 수 없습니다.
        </p>
      </div>
    </section>
  );
}
