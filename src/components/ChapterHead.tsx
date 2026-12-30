/** Home 각 영역의 세리프 제목. 오른쪽 설명은 9열부터 시작한다 */
export default function ChapterHead({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <div className="site-grid mb-8 items-end gap-y-6 md:mb-12 lg:mb-16">
      <h2
        lang="en"
        className="col-span-full font-serif text-[clamp(42px,11.5vw,68px)] leading-[1.06] tracking-[-0.055em] md:col-span-5 md:text-[clamp(52px,7.2vw,calc(104*var(--web-unit)))] lg:col-span-8"
      >
        {title}
        <span aria-hidden className="text-accent">
          .
        </span>
      </h2>
      <p className="col-span-full max-w-intro text-text-muted md:col-span-3 md:pb-1.5 lg:col-span-4">
        {children}
      </p>
    </div>
  );
}
