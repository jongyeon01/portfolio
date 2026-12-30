import type { CSSProperties } from "react";
import { principles } from "@/data/profile";

export default function Principles() {
  return (
    <section className="border-t border-line bg-surface-muted py-section">
      <div className="wrap">
        <h2 className="mx-auto pb-12 text-center text-[clamp(34px,9vw,50px)] leading-[1.2] font-semibold tracking-[-0.065em] md:pt-4 md:pb-18 md:text-[clamp(40px,5.1vw,calc(72*var(--web-unit)))]">
          {principles.heading[0]}
          <br />
          {principles.heading[1]}
          <span aria-hidden className="text-accent">
            .
          </span>
        </h2>
        <ul className="scroll-list grid grid-cols-2 gap-x-gutter gap-y-6 lg:grid-cols-4">
          {principles.items.map(({ title, text }, i) => (
            <li
              key={title}
              className="relative pt-5.25"
              style={{ "--i": i } as CSSProperties}
            >
              <span
                aria-hidden
                className="rule absolute inset-x-0 top-0 h-px bg-line"
              />
              <h3
                lang="en"
                className="mb-3 text-body-large leading-[1.3] font-semibold tracking-[-0.02em] md:text-[calc(22*var(--web-unit))]"
              >
                {title}
              </h3>
              <p className="text-small text-text-muted md:text-body">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
