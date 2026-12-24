import type { Project } from "@/data/projects";

/** 근거 수치. 수치와 구분선은 중립색을 유지하고 판정에만 강조색을 쓴다 */
export default function Metrics({
  metrics,
  verdict,
}: Pick<Project, "metrics" | "verdict">) {
  return (
    <>
      <dl className="grid auto-cols-fr grid-flow-col border-y border-line py-5">
        {metrics.map(({ label, value }) => (
          <div
            key={label}
            className="flex min-w-0 flex-col justify-between not-first:border-l not-first:border-line not-first:pl-4 not-last:pr-3"
          >
            <dt className="text-caption text-text-muted">{label}</dt>
            <dd className="mt-2 text-[clamp(30px,3vw,40px)] leading-[1.3] font-semibold tracking-[-0.05em]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-caption text-text-muted">
        <strong className="font-semibold text-accent">{verdict.result}</strong>{" "}
        · {verdict.reason}
      </p>
    </>
  );
}
