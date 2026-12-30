import { type CSSProperties, Fragment } from "react";
import type { Project } from "@/data/projects";

/** 전 → 후 수치가 읽는 순서대로 나타나게 하는 조각 */
function Step({ i, children }: { i: number; children: string }) {
  return (
    <span className="reveal-step" style={{ "--i": i } as CSSProperties}>
      {children}
    </span>
  );
}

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
            <dd className="mt-2 text-[clamp(30px,3vw,calc(40*var(--web-unit)))] leading-[1.3] font-semibold tracking-[-0.05em]">
              {value.split(" → ").map((part, i) => (
                <Fragment key={part}>
                  {i > 0 && (
                    <>
                      {" "}
                      <Step i={i * 2 - 1}>→</Step>{" "}
                    </>
                  )}
                  <Step i={i * 2}>{part}</Step>
                </Fragment>
              ))}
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
