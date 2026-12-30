import { ArrowRight } from "@/components/icons";
import type { ArchNode, Architecture as ArchitectureData } from "@/data/projects";

function Box({ node, core = false }: { node: ArchNode; core?: boolean }) {
  return (
    <div
      className={`relative w-full rounded-[4px] border bg-bg px-4 py-4 text-center ${core ? "border-accent" : "border-line"}`}
    >
      <p className="font-mono font-semibold">{node.name}</p>
      {node.role && (
        <p className="mt-1 text-small text-text-muted">{node.role}</p>
      )}
    </div>
  );
}

const columns: Record<number, string> = {
  2: "@lg:grid-cols-2",
  3: "@lg:grid-cols-3",
};

/** 위 → 핵심 → 아래 갈래의 구성도. 본문 폭이 좁으면 갈래를 세로로 쌓는다 */
export default function Architecture({
  top,
  edge,
  core,
  children,
}: ArchitectureData) {
  return (
    <figure className="@container">
      <figcaption className="sr-only">
        {`위에서 아래로 이어지는 구성도. 연결 순서: ${top.name}, ${core.name}, 그 아래에 ${children.map(({ name }) => name).join(", ")}.`}
      </figcaption>

      <div className="mx-auto max-w-[calc(400*var(--web-unit))]">
        <Box node={top} />
        <div
          className={`relative flex items-center justify-center ${edge ? "h-24" : "h-12"}`}
        >
          <span
            aria-hidden
            className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-text-muted"
          />
          <ArrowRight className="absolute -bottom-1 left-1/2 size-5 -translate-x-1/2 rotate-90 text-text-muted" />
          {edge && (
            <p className="relative -translate-y-1 bg-bg px-2 py-1 text-center text-small text-text-muted">
              {edge}
            </p>
          )}
        </div>
        <Box node={core} core />
      </div>

      <div
        aria-hidden
        className="mx-auto hidden h-8 w-px bg-text-muted @lg:block"
      />
      {/* 세로로 쌓을 때는 갈래끼리 이어진 것처럼 보이지 않게 왼쪽 선에서 하나씩 뻗는다 */}
      <ul
        className={`mx-auto grid max-w-[calc(400*var(--web-unit))] @lg:max-w-none @lg:gap-x-4 ${columns[children.length]}`}
      >
        {children.map((node) => (
          <li
            key={node.name}
            className="group relative flex pt-4 pl-10 @lg:pt-8 @lg:pl-0"
          >
            <span
              aria-hidden
              className="absolute top-0 left-4 h-full w-px bg-text-muted group-last:h-[calc(50%+8px)] @lg:left-1/2 @lg:h-8! @lg:-translate-x-1/2"
            />
            <span
              aria-hidden
              className="absolute top-[calc(50%+8px)] left-4 h-px w-6 bg-text-muted @lg:top-0 @lg:-right-2 @lg:-left-2 @lg:w-auto @lg:group-first:left-1/2 @lg:group-last:right-1/2"
            />
            <Box node={node} />
          </li>
        ))}
      </ul>
    </figure>
  );
}
