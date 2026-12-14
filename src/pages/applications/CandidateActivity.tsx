import { useState, type ReactNode } from "react";
import { Chip, EmptyRow, StatusTabs } from "../../components/erp";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import type { Row } from "../../services/types";
import { FeedbackDetails } from "../interviews/feedback-details";
import { CandidateIntakeSources } from "./CandidateIntakeSources";
import { dateTime } from "./candidate-format";
import { stageLabels } from "./stages";

type Tab = "activity" | "email" | "notes" | "interviews" | "sources";
type Event = { key: string; at: string; icon: string; title: string; body?: ReactNode };

const rsvpTone = { ACCEPTED: "green", DECLINED: "red", TENTATIVE: "amber", NEEDS_ACTION: "amber" } as const;

function isNote(history: Row) {
  return history.from === history.to && Boolean(history.reason);
}

function events(r: Row): Event[] {
  const rows: Event[] = [];
  for (const history of list(r.histories)) {
    const by = history.actor?.fullName ? `${history.actor.fullName}: ` : "";
    if (isNote(history))
      rows.push({ key: `h${history.id}`, at: history.createdAt, icon: "✎", title: "Ghi chú", body: `${by}“${history.reason}”` });
    else if (history.from)
      rows.push({
        key: `h${history.id}`,
        at: history.createdAt,
        icon: "→",
        title: "Chuyển giai đoạn",
        body: `${by}${stageLabels[history.from] ?? history.from} → ${stageLabels[history.to] ?? history.to}${history.reason ? ` · ${history.reason}` : ""}`,
      });
  }
  for (const proposal of list(r.proposals))
    rows.push({
      key: `p${proposal.id}`,
      at: proposal.createdAt,
      icon: "◆",
      title: `Đề xuất ${displayLabel(proposal.proposedStatus)} · ${displayLabel(proposal.status)}`,
      body: `${proposal.proposer?.fullName ?? ""}${proposal.reason ? `: ${proposal.reason}` : ""}`,
    });
  for (const interview of list(r.schedule))
    rows.push({
      key: `i${interview.id}`,
      at: interview.startAt,
      icon: "▦",
      title: `Phỏng vấn · ${displayLabel(interview.status)}`,
      body: `${dateTime(interview.startAt)} · ${displayLabel(interview.mode)}${interview.location ? ` · ${interview.location}` : ""}`,
    });
  for (const email of list(r.emails))
    rows.push({ key: `e${email.id}`, at: email.receivedAt, icon: "✉", title: email.direction === "OUTBOUND" ? "Email đã gửi" : "Email ứng viên gửi", body: email.subject });
  for (const intake of list(r.intakes))
    rows.push({ key: `s${intake.id}`, at: intake.createdAt, icon: "⇣", title: `Hồ sơ đến từ ${displayLabel(intake.source)}`, body: displayLabel(intake.status) });
  return rows.sort((left, right) => Date.parse(right.at) - Date.parse(left.at));
}

function Timeline({ rows, empty }: { rows: Event[]; empty: string }) {
  if (!rows.length) return <EmptyRow>{empty}</EmptyRow>;
  return (
    <ol className="m-0 list-none p-0">
      {rows.map((row) => (
        <li key={row.key} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3 border-b border-line py-3">
          <span aria-hidden="true" className="grid size-8 place-items-center border border-line text-sm text-ink">{row.icon}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="m-0 text-sm font-semibold text-ink">{row.title}</p>
              <time className="font-mono text-[11px] text-muted" dateTime={row.at}>{dateTime(row.at)}</time>
            </div>
            {row.body && <p className="m-0 mt-0.5 whitespace-pre-wrap text-sm text-muted wrap-anywhere">{row.body}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CandidateActivity({
  r,
  canNote,
  busy,
  onNote,
  onEmail,
}: {
  r: Row;
  canNote: boolean;
  busy: boolean;
  onNote: (note: string) => Promise<unknown>;
  onEmail?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("activity");
  const [note, setNote] = useState("");
  const all = events(r);
  const notes = all.filter((row) => row.title === "Ghi chú");
  const emails = list(r.emails);
  const schedule = list(r.schedule);
  const feedback = new Map<string, Row>(
    list(r.interviews).flatMap((interview: Row) => list(interview.attendees).map((person: Row) => [person.id, person.feedback] as [string, Row])),
  );

  return (
    <div className="min-w-0">
      <StatusTabs<Tab>
        label="Nội dung hồ sơ"
        value={tab}
        onChange={setTab}
        tabs={[
          ["activity", "Hoạt động", undefined],
          ["email", "Email", emails.length],
          ["notes", "Ghi chú", notes.length],
          ["interviews", "Phỏng vấn", schedule.length],
          ["sources", "Nguồn", list(r.intakes).length],
        ]}
      />
      {(tab === "activity" || tab === "notes") && canNote && (
        <form
          className="mt-3 border border-line"
          onSubmit={async (event) => {
            event.preventDefault();
            if (note.trim() && (await onNote(note))) setNote("");
          }}
        >
          <label className="sr-only" htmlFor="candidate-note">Ghi chú cho nhóm</label>
          <textarea
            id="candidate-note"
            value={note}
            maxLength={2000}
            rows={2}
            placeholder={`Viết ghi chú cho giai đoạn ${stageLabels[r.status] ?? ""}…`}
            onChange={(event) => setNote(event.target.value)}
            className="block w-full resize-y border-0 p-3 font-[inherit] text-sm text-ink outline-none"
          />
          <div className="flex justify-end border-t border-line bg-slate-50 px-2 py-2">
            <button type="submit" disabled={busy || !note.trim()} className="min-h-8 border-0 bg-accent px-3 text-sm font-semibold text-white disabled:opacity-50">
              Lưu ghi chú
            </button>
          </div>
        </form>
      )}
      {tab === "activity" && <Timeline rows={all} empty="Chưa có hoạt động." />}
      {tab === "notes" && <Timeline rows={notes} empty="Chưa có ghi chú." />}
      {tab === "email" && (
        <>
          <div className="flex items-center justify-between gap-3 py-3">
            <p className="m-0 text-xs text-muted">Chỉ hiện thư trong hộp thư Google của bạn có gắn với hồ sơ này.</p>
            {onEmail && (
              <button type="button" onClick={onEmail} className="min-h-8 shrink-0 border border-solid border-accent bg-white px-3 text-sm font-semibold text-ink hover:bg-accent hover:text-white">
                Soạn email
              </button>
            )}
          </div>
          {emails.length ? (
            <ul className="m-0 list-none border-t border-line p-0">
              {emails.map((email: Row) => (
                <li key={email.id} className="border-b border-line py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="m-0 text-sm font-semibold text-ink">{email.subject || "(Không có tiêu đề)"}</p>
                    <time className="font-mono text-[11px] text-muted">{dateTime(email.receivedAt)}</time>
                  </div>
                  <p className="m-0 text-xs text-muted">{email.direction === "OUTBOUND" ? `Gửi tới ${list(email.recipients).join(", ")}` : `Từ ${email.sender}`}</p>
                  {email.snippet && <p className="m-0 mt-1 text-sm text-muted">{email.snippet}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyRow>Chưa có email.</EmptyRow>
          )}
        </>
      )}
      {tab === "interviews" &&
        (schedule.length ? (
          <ul className="m-0 list-none p-0">
            {schedule.map((interview: Row) => (
              <li key={interview.id} className="border-b border-line py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="m-0 font-semibold text-ink">{dateTime(interview.startAt)} – {dateTime(interview.endAt).slice(-5)}</p>
                  <Chip tone={interview.status === "COMPLETED" ? "green" : interview.status === "CANCELLED" ? "gray" : "blue"}>{displayLabel(interview.status)}</Chip>
                </div>
                <p className="m-0 text-xs text-muted">
                  {displayLabel(interview.mode)}
                  {interview.location && ` · ${interview.location}`}
                  {interview.meetLink && (
                    <> · <a href={interview.meetLink} target="_blank" rel="noreferrer" className="font-semibold text-accent">Google Meet</a></>
                  )}
                  {interview.coordinator && ` · Điều phối: ${interview.coordinator.fullName}`}
                </p>
                <ul className="m-0 mt-2 grid list-none gap-1 p-0">
                  {list(interview.attendees).map((person: Row) => (
                    <li key={person.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="min-w-0 truncate text-ink">{person.email}</span>
                      <span className="font-mono text-[10px] uppercase text-muted">{person.type === "CANDIDATE" ? "Ứng viên" : "Hội đồng"}</span>
                      <Chip tone={rsvpTone[person.response as keyof typeof rsvpTone] ?? "gray"}>{displayLabel(person.response)}</Chip>
                      {person.type === "INTERVIEWER" && (person.submitted ? <Chip tone="green">Đã đánh giá</Chip> : <Chip tone="amber">Chưa đánh giá</Chip>)}
                      {feedback.get(person.id) && <FeedbackDetails feedback={feedback.get(person.id)!} />}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyRow>Chưa có lịch phỏng vấn.</EmptyRow>
        ))}
      {tab === "sources" && <CandidateIntakeSources intakes={list(r.intakes)} />}
    </div>
  );
}
