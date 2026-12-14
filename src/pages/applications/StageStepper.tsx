import { funnel, stageDays } from "./candidate-format";
import { stageLabels } from "./stages";
import type { Row } from "../../services/types";

/** Five-step pipeline with time spent per stage. Steps the user may move to are buttons. */
export function StageStepper({
  application,
  available,
  target,
  onSelect,
}: {
  application: Row;
  available: string[];
  target: string;
  onSelect: (stage: string) => void;
}) {
  const closed = application.status === "REJECTED" || application.status === "WITHDRAWN";
  const days = stageDays(application.createdAt, application.status, application.histories ?? []);
  const reached = Math.max(...funnel.map((stage, index) => (stage in days ? index : -1)));
  const current = funnel.indexOf(application.status as (typeof funnel)[number]);
  return (
    <div>
      <ol aria-label="Giai đoạn tuyển dụng" className="m-0 grid list-none grid-cols-2 gap-1 p-0 sm:grid-cols-5">
        {funnel.map((stage, index) => {
          const done = index < (current === -1 ? reached + 1 : current);
          const isCurrent = index === current;
          const canSelect = available.includes(stage);
          const body = (
            <>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                {done && <span aria-hidden="true">✓</span>}
                {stageLabels[stage]}
              </span>
              <span className="font-mono text-[11px] text-muted">
                {stage in days ? `${days[stage]} ngày${isCurrent ? " · hiện tại" : ""}` : canSelect ? "Chọn để chuyển" : " "}
              </span>
            </>
          );
          const tone = isCurrent
            ? "border-accent bg-accent-soft"
            : done
              ? "border-accent"
              : stage === target
                ? "border-accent bg-slate-50"
                : "border-line";
          return (
            <li key={stage} aria-current={isCurrent ? "step" : undefined}>
              {canSelect ? (
                <button
                  type="button"
                  aria-pressed={stage === target}
                  onClick={() => onSelect(stage)}
                  className={`grid w-full cursor-pointer gap-0.5 border-0 border-t-[3px] border-solid bg-white px-3 py-2 text-left hover:bg-slate-50 ${tone}`}
                >
                  {body}
                </button>
              ) : (
                <div className={`grid gap-0.5 border-t-[3px] px-3 py-2 ${tone}`}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      {closed && (
        <p className="m-0 mt-2 bg-slate-800 px-3 py-2 text-sm text-white">
          Hồ sơ đã {application.status === "REJECTED" ? "bị từ chối" : "rút"} ở vòng {stageLabels[funnel[Math.max(0, reached)]]}.
        </p>
      )}
    </div>
  );
}
