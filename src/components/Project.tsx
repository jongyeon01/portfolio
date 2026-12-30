import Image from "next/image";
import { projects } from "@/data/projects";
import ChapterHead from "./ChapterHead";
import EditorialLink from "./EditorialLink";
import Metrics from "./Metrics";
import SignalLine from "./SignalLine";

export default function Project() {
  return (
    <section id="project" className="border-t border-line py-section">
      <div className="wrap">
        <ChapterHead title="Project.">
          스스로 발견한 문제를 제품으로 만들고 검증한 기록입니다.
        </ChapterHead>
        <div className="grid gap-16 lg:gap-20">
          {projects.map((project, i) => {
            // 데스크톱에서만 짝수 번째의 사진과 글이 자리를 바꾼다
            const flipped = i % 2 === 1;
            return (
              <article
                key={project.slug}
                data-reveal
                className="site-grid items-center gap-y-6"
              >
                <Image
                  src={project.thumbnail.src}
                  alt={project.thumbnail.alt}
                  sizes="(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw"
                  className={`reveal-image col-span-full h-auto w-full md:col-span-4 md:[--wipe:0_0_0_100%] lg:col-span-7 lg:row-start-1 ${flipped ? "lg:col-start-6 lg:[--wipe:0_100%_0_0]" : ""}`}
                />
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
                  <h3 className="mb-4 text-[44px] leading-[1.08] font-semibold tracking-[-0.055em] md:text-[clamp(40px,4.6vw,66px)]">
                    {project.title}
                    <span aria-hidden className="text-accent">
                      .
                    </span>
                  </h3>
                  <p className="mb-4 font-mono text-caption text-text-muted">
                    {project.period} · {project.role}
                  </p>
                  <p className="mb-6 max-w-desc">{project.summary}</p>
                  <Metrics
                    metrics={project.metrics}
                    verdict={project.verdict}
                  />
                  <div className="mt-4 flex flex-wrap gap-4">
                    <EditorialLink
                      href={`/projects/${project.slug}`}
                      label={`${project.title} 사례 보기`}
                    >
                      사례 보기
                    </EditorialLink>
                    <EditorialLink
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
