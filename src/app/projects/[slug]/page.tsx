import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import Architecture from "@/components/Architecture";
import BackToTop from "@/components/BackToTop";
import EditorialLink from "@/components/EditorialLink";
import Metrics from "@/components/Metrics";
import SignalLine from "@/components/SignalLine";
import { ArrowLeft } from "@/components/icons";
import { CHAPTERS, projects } from "@/data/projects";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  const { src, width, height } = project.thumbnail.src;
  const shared = {
    title: project.title,
    description: project.summary,
    images: [{ url: src, width, height, alt: project.thumbnail.alt }],
  };
  return {
    title: `${project.title} | ${SITE.name}`,
    description: project.summary,
    // 주지 않으면 루트의 "/"를 물려받아 상세가 홈의 중복으로 처리된다
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      ...shared,
      type: "article",
      siteName: SITE.name,
      locale: SITE.locale,
      url: `/projects/${slug}`,
    },
    twitter: { ...shared, card: "summary_large_image" },
  };
}

const chapterRow =
  "site-grid items-start gap-y-4 border-b border-line py-8 md:py-12";
const chapterTitle =
  "col-span-full border-l border-line pl-4 text-[25px] leading-[1.3] font-semibold tracking-[-0.04em] md:col-span-3 md:text-[clamp(24px,3vw,calc(36*var(--web-unit)))] lg:col-span-4";
const chapterBody =
  "col-span-full grid max-w-[calc(720*var(--web-unit))] gap-10 md:col-span-5 lg:col-span-8";

/** B. The Fold — 왼쪽 제목과 오른쪽 이미지·근거를 오렌지 선으로 나눈다 */
export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <article className="wrap">
      <Link
        href="/#project"
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-small text-text-muted hover:text-text md:mt-8"
      >
        <ArrowLeft className="size-5" />
        <span lang="en">Project</span>
      </Link>

      <div className="site-grid">
        <header className="col-span-full flex flex-col justify-center gap-6 py-9 md:col-span-3 md:gap-8 md:pt-11 md:pb-18 lg:col-span-4">
          <div>
            <p lang="en" className="font-mono text-caption text-text-muted">
              Product Case Study
            </p>
            <h1 className="mt-5 mb-6 text-[clamp(64px,17vw,90px)] leading-[1.04] font-semibold tracking-[-0.075em] md:text-[clamp(46px,6.4vw,76px)] lg:text-[clamp(56px,7.6vw,calc(110*var(--web-unit)))]">
              {project.title}
              <span aria-hidden className="text-accent">
                .
              </span>
            </h1>
            <p className="font-mono text-caption text-text-muted">
              {project.period} · {project.role}
            </p>
            <p className="mt-1 text-caption text-text-muted">
              {project.status}
            </p>
          </div>
          <div className="border-l border-accent pl-4 lg:pl-6">
            <p className="mb-6 max-w-desc text-body-large">
              {project.summary}
            </p>
            <div className="flex flex-wrap gap-4">
              <EditorialLink
                href={project.liveUrl}
                label={`${project.title} 서비스 열기`}
              >
                서비스
              </EditorialLink>
              <EditorialLink
                href={project.repositoryUrl}
                label={`${project.title} 저장소 열기`}
              >
                저장소
              </EditorialLink>
            </div>
          </div>
        </header>

        <div className="relative col-span-full mb-10 grid content-start gap-6 pl-5 md:col-span-5 md:mb-0 md:py-12 md:pl-6 lg:col-span-8">
          <SignalLine className="left-0" />
          <Image
            src={project.thumbnail.src}
            alt={project.thumbnail.alt}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 66vw, (min-width: 768px) 62vw, 100vw"
            className="h-auto w-full"
          />
          <div>
            <h2 className="mb-6 font-semibold">핵심 성과</h2>
            <Metrics metrics={project.metrics} verdict={project.verdict} />
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        {CHAPTERS.map(({ key, title }) => (
          <Fragment key={key}>
            <section className={chapterRow}>
              <h2 className={chapterTitle}>{title}</h2>
              <div className={chapterBody}>
                {project.chapters[key].map(({ heading, text, images }) => (
                  <div key={text}>
                    {heading && (
                      <h3 className="mb-3 text-h4 font-semibold">{heading}</h3>
                    )}
                    <p className="leading-[1.8] text-text-muted md:text-body-large">
                      {text}
                    </p>
                    {images?.map(({ src, alt, caption }) => (
                      <figure key={src.src} className="mt-6">
                        <Image
                          src={src}
                          alt={alt}
                          sizes="(min-width: 1440px) 50vw, (min-width: 768px) 720px, 100vw"
                          className="h-auto w-full border border-line"
                        />
                        {caption && (
                          <figcaption className="mt-2 text-small text-text-muted">
                            {caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
            </section>
            {key === "features" && (
              <section className={chapterRow}>
                <h2 className={chapterTitle}>시스템 아키텍처</h2>
                <div className={chapterBody}>
                  <Architecture {...project.architecture} />
                </div>
              </section>
            )}
          </Fragment>
        ))}
        <section className={chapterRow}>
          <h2 className={chapterTitle}>사용 기술</h2>
          <dl className={`${chapterBody} gap-y-4!`}>
            {project.stack.map(({ category, items }) => (
              <div key={category} className="grid gap-1 lg:grid-cols-[1fr_2fr]">
                <dt lang="en" className="font-mono text-small text-text-muted">
                  {category}
                </dt>
                <dd>{items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <nav
        aria-label="프로젝트 이동"
        className="flex flex-wrap items-center justify-between gap-4 pt-8 pb-16"
      >
        <Link
          href="/#project"
          className="inline-flex min-h-11 items-center gap-2 text-small text-text-muted hover:text-text"
        >
          <ArrowLeft className="size-5" />
          전체 작업
        </Link>
        <EditorialLink href={`/projects/${next.slug}`}>
          다음 사례: {next.title}
        </EditorialLink>
      </nav>
      <BackToTop />
    </article>
  );
}
