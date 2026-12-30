import { type CSSProperties, Fragment } from "react";
import { about, profile } from "@/data/profile";
import ChapterHead from "./ChapterHead";
import EditorialLink from "./EditorialLink";

export default function About() {
  const words = about.heading.split(" ");
  return (
    <section id="about" className="border-t border-line py-section">
      <div className="wrap">
        <ChapterHead title="About">
          {`${profile.name} · ${profile.role}`}
        </ChapterHead>
        <div className="site-grid items-start gap-y-6">
          <h3 className="scroll-ink col-span-full text-balance text-[clamp(40px,11vw,70px)] leading-[1.17] font-semibold tracking-[-0.07em] md:col-span-4 md:text-[clamp(44px,6.2vw,calc(88*var(--web-unit)))] lg:col-span-7">
            {words.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && " "}
                <span style={{ "--i": i } as CSSProperties}>{word}</span>
              </Fragment>
            ))}
            <span
              aria-hidden
              className="text-accent"
              style={{ "--i": words.length } as CSSProperties}
            >
              .
            </span>
          </h3>
          <div className="col-span-full pl-4 md:col-span-4 md:pt-3 md:pl-0 lg:col-start-9">
            <p className="mb-5 max-w-desc text-h4 font-semibold">
              {about.lead}
            </p>
            {about.story.map((text) => (
              <p key={text} className="mb-5 max-w-desc text-text-muted">
                {text}
              </p>
            ))}
            <EditorialLink href={profile.resumeUrl}>이력서 보기</EditorialLink>
          </div>
        </div>
      </div>
    </section>
  );
}
