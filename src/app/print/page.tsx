import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import heroImage from "@/assets/hero-print.webp";
import Architecture from "@/components/Architecture";
import Logo from "@/components/Logo";
import { about, contact, links, principles, profile } from "@/data/profile";
import { CHAPTERS, projects, type Project } from "@/data/projects";
import { SITE } from "@/lib/site";
import "./print.css";

export const metadata: Metadata = {
  title: SITE.name,
  robots: { index: false, follow: false },
};

const SITE_HOST = "www.jongyeon.dev";

const shortUrl = (url: string) =>
  decodeURI(url).replace(/^https:\/\/(www\.)?/, "");

function Url({ href }: { href: string }) {
  return <a href={href}>{shortUrl(href)}</a>;
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="row">
      <h2>{title}</h2>
      <div className="row-body">{children}</div>
    </section>
  );
}

/** 이미지가 한 장인 항목이 이어지면 마지막 항목 아래에 나란히 모은다. 지면에서 크게 보이면서 쪽수가 늘지 않는다 */
function gatherShots(blocks: Project["chapters"]["solution"]) {
  let held: NonNullable<(typeof blocks)[number]["images"]> = [];
  return blocks.map((block, i) => {
    const shots = [
      ...held,
      // 글과 떨어지므로 설명이 없으면 항목 제목으로 구분한다
      ...(block.images ?? []).map((image) => ({
        ...image,
        caption: image.caption ?? block.heading,
      })),
    ];
    const joinsNext =
      block.images?.length === 1 && blocks[i + 1]?.images?.length === 1;
    held = joinsNext ? shots : [];
    return { ...block, shots: joinsNext ? [] : shots };
  });
}

function Case({ project }: { project: Project }) {
  return (
    <article className="case">
      <header className="case-head">
        <div>
          <p className="meta">Product Case Study</p>
          <h1>
            {project.title}
            <span className="accent">.</span>
          </h1>
          <p className="meta">
            {project.period}
            <br />
            {project.role} · {project.status}
          </p>
          <p className="summary">{project.summary}</p>
          <p className="meta">
            <Url href={project.liveUrl} />
            <br />
            <Url href={project.repositoryUrl} />
          </p>
        </div>
        <div className="case-visual">
          <Image
            src={project.thumbnail.src}
            alt={project.thumbnail.alt}
            loading="eager"
            unoptimized
          />
          {project.metrics.map(({ label, value }) => (
            <div key={label} className="metric">
              <p className="small">{label}</p>
              <p className="value">{value}</p>
              <p className="small">
                <strong className="accent">{project.verdict.result}</strong> ·{" "}
                {project.verdict.reason}
              </p>
            </div>
          ))}
        </div>
      </header>

      {CHAPTERS.map(({ key, title }) => (
        <Fragment key={key}>
          <Row title={title}>
            {gatherShots(project.chapters[key]).map(({ heading, text, shots }) => (
              <div key={text} className="block">
                {heading && <h3>{heading}</h3>}
                <p>{text}</p>
                {shots.length > 0 && (
                  <div className="shots">
                    {shots.map(({ src, alt, caption }) => (
                      <figure key={src.src}>
                        <Image src={src} alt={alt} loading="eager" unoptimized />
                        {caption && <figcaption>{caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </Row>
          {key === "solution" && (
            <Row title="시스템 아키텍처">
              <div className="block diagram">
                <Architecture {...project.architecture} />
              </div>
            </Row>
          )}
        </Fragment>
      ))}

      <Row title="사용 기술">
        <dl className="block stack">
          {project.stack.map(({ category, items }) => (
            <div key={category}>
              <dt className="meta">{category}</dt>
              <dd>{items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Row>
    </article>
  );
}

/**
 * public/portfolio.pdf의 원고. npm run pdf가 이 화면을 인쇄한다.
 * 사이트는 이메일 주소를 글자로 드러내지 않으므로 배포본에서는 열리지 않게 한다
 */
export default function PrintPage() {
  if (process.env.VERCEL) notFound();

  return (
    <div className="print-doc">
      <section className="cover">
        <Logo className="cover-logo" />
        <p lang="en" className="cover-title">
          From problem
          <br />
          to product.
        </p>
        <Image
          src={heroImage}
          alt="안경을 쓰고 검은 터틀넥에 회색 재킷을 입은 김종연의 정면 사진"
          loading="eager"
          unoptimized
        />
        <p className="small">AI 보정 이미지</p>
        <div className="cover-intro">
          <p className="slogan">
            {profile.slogan[0]}
            <br />
            {profile.slogan[1]}
          </p>
          <p>{profile.positioning}</p>
        </div>
        <p className="cover-foot meta">
          <span>
            {profile.name} · {profile.role}
          </span>
          <a href={`https://${SITE_HOST}`}>{SITE_HOST}</a>
        </p>
      </section>

      {projects.map((project) => (
        <Case key={project.slug} project={project} />
      ))}

      <section className="closing">
        <h1>
          {about.heading}
          <span className="accent">.</span>
        </h1>
        <Row title="소개">
          <div className="block">
            <h3>{about.lead}</h3>
            {about.story.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </Row>
        <Row title="원칙">
          <ul className="block principles">
            {principles.items.map(({ title, text }) => (
              <li key={title}>
                <h3 lang="en">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </Row>
        <Row title="연락처">
          <div className="block">
            <h3>{contact.heading.join(" ")}</h3>
            <p>{contact.text}</p>
          </div>
          <dl className="block stack">
            {profile.email && (
              <div>
                <dt className="meta">Email</dt>
                <dd>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </dd>
              </div>
            )}
            {[
              { label: "Portfolio", href: `https://${SITE_HOST}` },
              { label: "Resume", href: profile.resumeUrl },
              ...links,
            ].map(({ label, href }) => (
              <div key={label}>
                <dt className="meta">{label}</dt>
                <dd>
                  <Url href={href} />
                </dd>
              </div>
            ))}
          </dl>
        </Row>
      </section>
    </div>
  );
}
