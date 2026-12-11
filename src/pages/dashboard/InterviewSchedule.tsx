import { Chip, EmptyRow } from "../../components/erp";
import { dayLabel, time } from "./format";
import type { InterviewCard } from "./types";

const rsvp: Record<string, { label: string; tone: "green" | "amber" | "red" | "gray" }> = {
  ACCEPTED: { label: "Đã xác nhận", tone: "green" },
  TENTATIVE: { label: "Có thể tham gia", tone: "amber" },
  DECLINED: { label: "Từ chối", tone: "red" },
  NEEDS_ACTION: { label: "Chờ xác nhận", tone: "amber" },
};

export function InterviewSchedule({ rows, detailed }: { rows: InterviewCard[]; detailed: boolean }) {
  if (!rows.length) return <EmptyRow>Chưa có lịch phỏng vấn sắp tới.</EmptyRow>;
  return (
    <ul className="m-0 list-none p-0">
      {rows.map((row) => {
        const candidate = row.attendees.find((attendee) => attendee.type === "CANDIDATE");
        const panel = row.attendees
          .filter((attendee) => attendee.type !== "CANDIDATE")
          .map((attendee) => attendee.name ?? attendee.email);
        const answer = rsvp[candidate?.response ?? ""];
        return (
          <li key={row.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-b border-line py-3">
            <p className="m-0 font-mono text-sm leading-5 text-ink">
              {time(row.startAt)}
              <br />
              <span className="text-muted">{detailed ? time(row.endAt) : dayLabel(row.startAt)}</span>
            </p>
            <div className="min-w-0">
              <p className="m-0 truncate font-semibold text-ink">{row.application.candidate.fullName}</p>
              <p className="m-0 truncate text-xs text-muted">
                {row.application.job.title}
                {detailed && ` · ${dayLabel(row.startAt)}`}
              </p>
              {detailed && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  {panel.length > 0 && <span className="min-w-0 truncate">Hội đồng: {panel.join(", ")}</span>}
                  {row.mode === "ONLINE" && row.meetLink ? (
                    <a href={row.meetLink} target="_blank" rel="noreferrer" className="font-semibold text-accent no-underline hover:underline">
                      Google Meet
                    </a>
                  ) : (
                    row.location && <span>{row.location}</span>
                  )}
                  {answer && <Chip tone={answer.tone}>{answer.label}</Chip>}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
