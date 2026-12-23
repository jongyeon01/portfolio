import { about, profile } from "@/data/profile";
import ChapterHead from "./ChapterHead";
import EditorialLink from "./EditorialLink";

export default function About() {
  return (
    <section id="about" className="border-t border-line py-section">
      <div className="wrap">
        <ChapterHead title="About.">
          {`${profile.name} · ${profile.role}`}
        </ChapterHead>
        <div className="site-grid items-start gap-y-6">
          <h3 className="col-span-full text-balance text-[clamp(40px,11vw,70px)] leading-[1.17] font-semibold tracking-[-0.07em] md:col-span-4 md:text-[clamp(44px,6.2vw,88px)] lg:col-span-7">
            {about.heading}
            <span aria-hidden className="text-accent">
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
