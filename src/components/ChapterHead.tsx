/** Home 각 영역의 세리프 제목. 오른쪽 설명은 9열부터 시작한다 */
export default function ChapterHead({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <div className="site-grid mb-group items-end gap-y-4">
      <h2
        lang="en"
        className="col-span-full font-serif tracking-[-0.055em] md:col-span-5 lg:col-span-8 text-web-h1"
      >
        {title}
        <span aria-hidden className="text-accent">
          .
        </span>
      </h2>
      <p className="col-span-full max-w-intro text-web-body text-text-muted md:col-span-3 md:pb-2 lg:col-span-4">
        {children}
      </p>
    </div>
  );
}
