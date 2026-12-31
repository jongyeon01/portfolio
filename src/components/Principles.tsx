import type { CSSProperties } from "react";
import { principles } from "@/data/profile";

export default function Principles() {
  return (
    <section className="border-t border-line bg-surface-muted py-section">
      <div className="wrap">
        <h2 className="mx-auto pb-group text-center font-semibold tracking-[-0.065em] text-web-h1">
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
              className="relative pt-[17px]"
              style={{ "--i": i } as CSSProperties}
            >
              <span
                aria-hidden
                className="rule absolute inset-x-0 top-0 h-px bg-line"
              />
              <h3
                lang="en"
                className="mb-2 font-semibold tracking-[-0.02em] text-web-h4"
              >
                {title}
              </h3>
              <p className="text-web-body text-text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
