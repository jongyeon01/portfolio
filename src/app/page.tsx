import ThemeToggle from "@/components/ThemeToggle";

// 3단계 확인용 임시 견본. 4단계에서 Home으로 교체한다
const colors = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-muted", "bg-surface-muted"],
  ["line", "bg-line"],
  ["text-muted", "bg-text-muted"],
  ["text", "bg-text"],
  ["accent", "bg-accent"],
  ["signature", "bg-signature"],
];

const types = [
  ["display", "text-display font-semibold"],
  ["h1", "text-h1 font-semibold"],
  ["h2", "text-h2 font-semibold"],
  ["h3", "text-h3 font-semibold"],
  ["h4", "text-h4 font-semibold"],
  ["body-large", "text-body-large"],
  ["body", "text-body"],
  ["small", "text-small"],
  ["caption", "text-caption"],
];

export default function Specimen() {
  return (
    <main>
      <header className="wrap flex items-center justify-between border-b border-line py-4">
        <h1 className="text-h4 font-semibold">디자인 토큰 견본</h1>
        <ThemeToggle />
      </header>

      <section className="wrap py-section">
        <h2 className="mb-8 font-serif text-h1">Color</h2>
        <ul className="grid grid-cols-2 gap-gutter lg:grid-cols-4">
          {colors.map(([name, className]) => (
            <li key={name}>
              <div className={`h-20 border border-line ${className}`} />
              <p className="mt-2 font-mono text-caption text-text-muted">{name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line bg-surface-muted py-section">
        <div className="wrap">
          <h2 className="mb-8 font-serif text-h1">Type</h2>
          {types.map(([name, className]) => (
            <div key={name} className="border-t border-line py-4">
              <p className="font-mono text-caption text-text-muted">{name}</p>
              <p className={className}>반칸 BANKAN 2026</p>
            </div>
          ))}
          <p className="mt-8 max-w-desc text-text-muted">
            보조 본문 색과 설명 너비를 확인하는 문장입니다. 한글은 어절 단위로 줄이
            바뀌어야 합니다. <span className="text-accent">강조 텍스트</span>
          </p>
        </div>
      </section>

      <section className="wrap border-t border-line py-section">
        <h2 className="mb-8 font-serif text-h1">Grid</h2>
        <div className="site-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              data-col
              className={`h-24 bg-surface-muted text-center font-mono text-caption ${
                i > 7 ? "hidden lg:block" : i > 3 ? "hidden md:block" : ""
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
