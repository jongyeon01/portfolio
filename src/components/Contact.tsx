import { contact, links, profile } from "@/data/profile";
import CopyEmail from "./CopyEmail";
import { ExternalLink } from "./icons";
import styles from "./Contact.module.css";

const row =
  "group flex min-h-14 w-full items-center justify-between gap-4 text-body-large transition-colors hover:text-accent motion-reduce:transition-none";

export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="border-t border-line py-section"
    >
      <div className="wrap site-grid items-start gap-y-10">
        <div className="col-span-full md:col-span-5 lg:col-span-8">
          {contact.status && (
            <p lang="en" className="mb-4 font-mono text-small text-accent">
              {contact.status}
            </p>
          )}
          <h2
            id="contact-title"
            className="text-[clamp(46px,12vw,68px)] leading-[1.14] font-semibold tracking-[-0.07em] md:text-[clamp(48px,7vw,calc(100*var(--web-unit)))]"
          >
            {contact.heading[0]}
            <br />
            {contact.heading[1]}
            <span aria-hidden className="text-accent">
              .
            </span>
          </h2>
          <p className="mt-6 text-text-muted">{contact.text}</p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-small">
            {contact.meta.map(({ term, desc }) => (
              <div key={term} className="flex gap-2">
                <dt className="text-text-muted">{term}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul
          className={`${styles.list} col-span-full divide-y divide-line border-y border-line md:col-span-3 lg:col-span-4`}
        >
          {profile.email && (
            <li>
              <CopyEmail className={row} />
            </li>
          )}
          {[{ label: "Resume", href: profile.resumeUrl }, ...links].map(
            ({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${label} (새 탭)`}
                  className={row}
                >
                  <span lang="en">{label}</span>
                  <ExternalLink className="nudge size-5 shrink-0 text-accent" />
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
