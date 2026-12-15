import { Link } from "react-router-dom";
import { Chip, EmptyRow } from "../../components/erp";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import type { Row, User } from "../../services/types";
import type { useAction } from "../../hooks/useRequests";
import { InterviewDetailActions } from "./InterviewDetails";
import { timeFormat } from "./interview-display";
import { addDays, dayHeading, dayKey } from "./week";

const rsvp = { ACCEPTED: "green", DECLINED: "red", TENTATIVE: "amber", NEEDS_ACTION: "amber" } as const;

function candidateAnswer(interview: Row) {
  return list(interview.attendees).find((person: Row) => person.type === "CANDIDATE")?.response ?? "NEEDS_ACTION";
}

function cardTone(interview: Row) {
  if (interview.status === "CANCELLED" || interview.status === "ERROR") return "border-line bg-slate-50 text-muted line-through";
  if (interview.status === "COMPLETED") return "border-line bg-white";
  return candidateAnswer(interview) === "ACCEPTED" ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50";
}

export function WeekView({
  rows,
  start,
  focus,
  onFocus,
  user,
  action,
  onEdit,
}: {
  rows: Row[];
  start: number;
  focus: string;
  onFocus: (id: string) => void;
  user: User;
  action: ReturnType<typeof useAction>;
  onEdit: (interview: Row, attendeesOnly: boolean) => void;
}) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const byDay = new Map<string, Row[]>();
  for (const row of rows) byDay.set(dayKey(row.startAt), [...(byDay.get(dayKey(row.startAt)) ?? []), row]);
  const visible = days.filter((day, index) => index < 5 || byDay.has(dayKey(day)));
  const today = dayKey(Date.now());
  const selected = rows.find((row) => row.id === focus);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="overflow-x-auto">
        <div className="grid min-w-[44rem] border-t border-accent" style={{ gridTemplateColumns: `repeat(${visible.length}, minmax(0, 1fr))` }}>
          {visible.map((day) => {
            const key = dayKey(day);
            const items = byDay.get(key) ?? [];
            return (
              <section key={key} aria-label={dayHeading(day)} className="min-h-64 border-r border-line px-2 last:border-r-0">
                <h2 className={`m-0 border-b border-accent py-2 text-sm font-bold ${key === today ? "text-accent" : "text-ink"}`}>
                  {dayHeading(day)}
                  {key === today && <span className="ml-1 font-mono text-[10px] uppercase">· hôm nay</span>}
                </h2>
                <ul className="m-0 mt-2 grid list-none gap-2 p-0">
                  {items.map((row) => (
                    <li key={row.id}>
                      <button
                        type="button"
                        aria-pressed={row.id === focus}
                        onClick={() => onFocus(row.id === focus ? "" : row.id)}
                        className={`block w-full cursor-pointer border border-solid p-2.5 text-left aria-pressed:outline-2 aria-pressed:outline-ink ${cardTone(row)}`}
                      >
                        <span className="block font-mono text-xs font-semibold text-ink">{timeFormat.format(new Date(row.startAt))}</span>
                        <span className="block truncate text-sm font-semibold text-ink">{row.application?.candidate?.fullName}</span>
                        <span className="block truncate text-xs text-muted">
                          {row.application?.job?.code ?? row.application?.job?.title}
                          {row.round ? ` · Vòng ${row.round}` : ""}
                        </span>
                        <span className="block truncate text-xs text-muted">{row.coordinator?.fullName ?? row.organizer?.fullName}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        {!rows.length && <EmptyRow>Không có lịch phỏng vấn trong tuần này.</EmptyRow>}
      </div>

      <aside aria-label="Chi tiết lịch" className="border-t border-accent pt-3">
        {selected ? (
          <Detail interview={selected} user={user} action={action} onEdit={onEdit} />
        ) : (
          <p className="m-0 text-sm text-muted">Chọn một lịch để xem chi tiết và phản hồi của người tham dự.</p>
        )}
      </aside>
    </div>
  );
}

function Detail({ interview: i, user, action, onEdit }: { interview: Row; user: User; action: ReturnType<typeof useAction>; onEdit: (interview: Row, attendeesOnly: boolean) => void }) {
  const day = dayHeading(Date.parse(i.startAt));
  const canOpen = user.role !== "RECRUITER" || i.application?.ownerId === user.id;
  return (
    <div className="grid gap-3">
      <div>
        <h2 className="m-0 text-base font-bold text-ink">Chi tiết lịch</h2>
        <p className="m-0 font-mono text-xs text-muted">
          {day} · {timeFormat.format(new Date(i.startAt))}–{timeFormat.format(new Date(i.endAt))}
        </p>
        <p className="m-0 mt-1 text-xl font-bold tracking-tight text-ink">{i.application?.candidate?.fullName}</p>
        <p className="m-0 text-sm text-muted">
          {i.application?.job?.title}
          {i.round ? ` · Vòng ${i.round}` : ""}
        </p>
      </div>
      <dl className="m-0">
        {[
          ["Hình thức", `${displayLabel(i.mode)}${i.location ? ` · ${i.location}` : ""}`],
          ["Người tổ chức", i.coordinator?.fullName ?? i.organizer?.fullName ?? "—"],
          ["Trạng thái", displayLabel(i.status)],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2 border-b border-line py-2 text-sm">
            <dt className="text-muted">{label}</dt>
            <dd className="m-0 font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Phản hồi lịch</p>
        <ul className="m-0 list-none p-0">
          {list(i.attendees).map((person: Row) => (
            <li key={person.id} className="flex items-center justify-between gap-2 border-b border-line py-2 text-sm">
              <span className="min-w-0 truncate text-ink">
                {person.name ?? person.email}
                {person.type === "CANDIDATE" && <span className="text-muted"> (ứng viên)</span>}
              </span>
              <Chip tone={rsvp[person.response as keyof typeof rsvp] ?? "gray"}>{displayLabel(person.response)}</Chip>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-2">
        {i.meetLink && i.status === "SCHEDULED" && (
          <a href={i.meetLink} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center bg-accent px-4 text-sm font-semibold text-white no-underline hover:bg-accent-hover">
            Vào Google Meet
          </a>
        )}
        {canOpen && (
          <Link to={`/applications/${i.applicationId}`} className="inline-flex min-h-10 items-center border border-line px-4 text-sm font-semibold text-ink no-underline hover:bg-canvas">
            Xem hồ sơ
          </Link>
        )}
        <InterviewDetailActions interview={i} user={user} action={action} onEdit={onEdit} />
      </div>
    </div>
  );
}
