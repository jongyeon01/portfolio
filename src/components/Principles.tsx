import { principles } from "@/data/profile";

export default function Principles() {
  return (
    <section className="border-t border-line bg-surface-muted py-section">
      <div className="wrap">
        <h2 className="mx-auto pb-12 text-center text-[clamp(34px,9vw,50px)] leading-[1.2] font-semibold tracking-[-0.065em] md:pt-4 md:pb-18 md:text-[clamp(40px,5.1vw,72px)]">
          {principles.heading[0]}
          <br />
          {principles.heading[1]}
          <span aria-hidden className="text-accent">
            .
          </span>
        </h2>
        <ul className="grid grid-cols-2 gap-x-gutter gap-y-6 lg:grid-cols-4">
          {principles.items.map(({ title, text }) => (
            <li key={title} className="border-t border-line pt-5">
              <h3
                lang="en"
                className="mb-3 text-body-large leading-[1.3] font-semibold tracking-[-0.02em] md:text-[22px]"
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
