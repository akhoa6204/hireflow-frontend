import { Chip, Section, type Tone } from "../../components/erp";
import { displayLabel } from "../../lib/labels";
import type { Row } from "../../services/types";
import { scorecard } from "./candidate-format";

const tones: Record<string, Tone> = { STRONG_HIRE: "green", HIRE: "green", CONSIDER: "amber", NO_HIRE: "red" };

export function CandidateScorecard({ interviews, interviewers }: { interviews: Row[]; interviewers: number }) {
  const card = scorecard(interviews);
  return (
    <Section title="Thẻ đánh giá">
      {card.overall === null ? (
        <p className="m-0 py-3 text-sm text-muted">Chưa có đánh giá phỏng vấn.</p>
      ) : (
        <>
          <p className="m-0 mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-ink">{card.overall.toLocaleString("vi-VN")}</span>
            <span className="text-sm text-muted">/ 5 · {card.count}{interviewers ? ` trên ${interviewers}` : ""} người đã nộp</span>
          </p>
          <dl className="m-0 mt-3 grid gap-2">
            {card.criteria.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[minmax(0,1fr)_6rem_2.5rem] items-center gap-2 text-sm">
                <dt className="text-ink">{label}</dt>
                <dd className="m-0 h-1.5 bg-slate-100" aria-hidden="true">
                  <span className="block h-full bg-accent" style={{ width: `${(value / 5) * 100}%` }} />
                </dd>
                <dd className="m-0 text-right font-mono text-xs">{value.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(card.recommendations).map(([key, count]) => (
              <Chip key={key} tone={tones[key] ?? "gray"}>{displayLabel(key)} · {count}</Chip>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}
