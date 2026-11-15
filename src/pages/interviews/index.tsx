import { displayLabel } from "../../lib/labels";
import { FeedbackDetails } from "./feedback-details";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { fmt, form, iso, list, split } from "../../lib/format";
import { Button, Data, Dialog, Field, Head, Msg, Panel, Select, DataTable, Pagination } from "../../components/ui";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../services/http";
import { useState } from "react";
import type { Row } from "../../services/types";

function localDatetime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const calendarZone = "Asia/Ho_Chi_Minh";
const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: calendarZone, dateStyle: "short" });
const timeFormat = new Intl.DateTimeFormat("vi-VN", { timeZone: calendarZone, hour: "2-digit", minute: "2-digit" });
const attendeeRoles: Record<string, string> = {
  CANDIDATE: "Ứng viên",
  ORGANIZER: "Người tổ chức",
  INTERVIEWER: "Người phỏng vấn",
};
const interviewStyles = {
  PENDING: { label: "Đang chờ", color: "bg-amber-50 text-amber-900 ring-amber-400" },
  SCHEDULED: { label: "Đã lên lịch", color: "bg-accent-soft text-accent ring-accent" },
  COMPLETED: { label: "Đã hoàn tất", color: "bg-sky-100 text-sky-900 ring-sky-500" },
  CANCELLED: { label: "Đã hủy", color: "bg-rose-100 text-rose-900 ring-rose-500" },
  ERROR: { label: "Lỗi đặt lịch", color: "bg-slate-200 text-slate-800 ring-slate-500" },
};

function interviewStyle(status: string) {
  return interviewStyles[status as keyof typeof interviewStyles] ?? { label: status, color: "bg-canvas text-ink ring-line" };
}

function InterviewCalendar({ month, rows, onSelect }: {
  month: string;
  rows: Row[];
  onSelect: (id: string) => void;
}) {
  const [year, index] = month.split("-").map(Number);
  const leadingDays = (new Date(Date.UTC(year, index - 1, 1)).getUTCDay() + 6) % 7;
  const monthDays = new Date(Date.UTC(year, index, 0)).getUTCDate();
  const eventsByDay = new Map<string, Row[]>();
  for (const row of rows) {
    const day = dayFormat.format(new Date(row.startAt));
    const events = eventsByDay.get(day) ?? [];
    events.push(row);
    eventsByDay.set(day, events);
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[42rem] grid-cols-7 overflow-hidden rounded-lg border border-line text-sm">
        {["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"].map(label => (
          <div key={label} className="bg-canvas p-2 text-center font-semibold text-muted">{label}</div>
        ))}
        {Array.from({ length: Math.ceil((leadingDays + monthDays) / 7) * 7 }, (_, cell) => {
          const day = cell - leadingDays + 1;
          if (day < 1 || day > monthDays) return <div key={cell} className="min-h-24 border-t border-line bg-canvas" />;
          const key = `${month}-${String(day).padStart(2, "0")}`;
          const today = dayFormat.format(new Date()) === key;
          return (
            <div key={cell} className="min-h-24 min-w-0 border-r border-t border-line p-1.5">
              <time dateTime={key} aria-current={today ? "date" : undefined}
                className={today ? "inline-block rounded-full bg-accent px-2 py-0.5 text-white font-semibold" : "px-1 text-muted"}>{day}</time>
              {(eventsByDay.get(key) ?? []).map(row => {
                const time = timeFormat.format(new Date(row.startAt));
                const name = row.application.candidate.fullName;
                const style = interviewStyle(row.status);
                return (
                  <button key={row.id} type="button" title={`${time} · ${name} · ${style.label}`} onClick={() => onSelect(row.id)}
                    className={`mt-1 grid w-full min-w-0 cursor-pointer rounded border-0 px-1.5 py-1 text-left text-xs hover:ring-1 focus-visible:outline-2 focus-visible:outline-accent ${style.color}`}>
                    <span className="font-semibold">{time}</span>
                    <span className="truncate">{name}</span>
                    <span>{style.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Interviews() {
  const u = useCurrentUser();
  const a = useAction();
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [month, setMonth] = useState(() => dayFormat.format(new Date()).slice(0, 7));
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const selected = params.get("interview") ?? "";
  function setSelected(id: string) {
    setParams(id ? { interview: id } : {}, { replace: true });
  }
  const [reschedule, setReschedule] = useState<Row | null>(null);
  const [attendeesOnly, setAttendeesOnly] = useState(false);
  const calendarQuery = new URLSearchParams({ month, ...(search ? { search } : {}) });
  const calendar = useData(`/interviews?${calendarQuery}`, view === "calendar");
  const { result, page, pages, setPage } = usePagedData("/interviews", { search }, view === "list");
  const interviewDetail = useData(`/interviews?interviewId=${encodeURIComponent(selected)}`, Boolean(selected));
  const selectedInterview = list(interviewDetail.data)[0];
  const [year, monthNumber] = month.split("-").map(Number);
  function moveMonth(offset: number) {
    setSelected("");
    setMonth(new Date(Date.UTC(year, monthNumber - 1 + offset, 1)).toISOString().slice(0, 7));
  }

  function interviewDetails(i: Row) {
    const app = i.application;
    const edit = u.role === "HR_LEAD" || app?.ownerId === u.id;
    return (
      <Panel key={i.id} title={`Ứng viên: ${app?.candidate?.fullName ?? "Chưa có tên"}`}>
        <p className="text-sm text-muted">{[app?.job?.title, app?.candidate?.normalizedEmail].filter(Boolean).join(" · ")}</p>
        <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${interviewStyle(i.status).color}`}>{interviewStyle(i.status).label}</span>
          {i.status === "SCHEDULED" && i.organizerId === u.id && i.eventId &&
            <>
              <Button type="button" variant="secondary" onClick={() => { setSelected(""); setAttendeesOnly(false); setReschedule(i); }}>Đổi lịch</Button>
              {new Date(i.startAt) > new Date() && <Button type="button" variant="secondary"
                onClick={() => { setSelected(""); setAttendeesOnly(true); setReschedule(i); }}>Sửa người phỏng vấn</Button>}
            </>}
          <Link to={`/applications/${i.applicationId}`} className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">
            Xem hồ sơ ứng viên
          </Link>
        </div>
        <p className="my-[0.45rem] mx-0">
          {fmt(i.startAt)} – {fmt(i.endAt)} · {i.mode === "ONLINE" ? "Trực tuyến" : "Tại văn phòng"}
        </p>
        <p className="my-[0.45rem] mx-0">
          {i.location || ""}
          {i.meetLink && (
            <a href={i.meetLink} target="_blank" rel="noreferrer" className="text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">
              Google Meet
            </a>
          )}
        </p>
        <DataTable
          rows={list(i.attendees)}
          columns={[
            ["Email", (r) => r.email],
            ["Vai trò", (r) => attendeeRoles[r.type] ?? r.type],
            ["Phản hồi lời mời", (r) => displayLabel(r.response)],
            [
              "Đánh giá",
              (r) =>
                r.feedback
                  ? <FeedbackDetails feedback={r.feedback} />
                  : "Chưa có",
            ],
          ]}
        />
        {edit && (
          <div className="flex items-center gap-[0.6rem] flex-wrap [margin:0.65rem_0_1rem]">
            {i.status === "SCHEDULED" && (
              <>
                <Button
                  disabled={a.busy || new Date(i.startAt) > new Date()}
                  onClick={() =>
                    void a.run(() =>
                      api(`/interviews/${i.id}/complete`, "POST"),
                    )
                  }
                >
                  Hoàn tất
                </Button>
                {i.organizerId === u.id && (
                  <Button
                    variant="danger"
                    onClick={() => {
                      if (confirm("Hủy lịch trên Google Calendar?"))
                        void a.run(() =>
                          api(`/interviews/${i.id}/cancel`, "POST"),
                        );
                    }}
                  >
                    Hủy lịch
                  </Button>
                )}
              </>
            )}
            {i.status === "COMPLETED" &&
              list(i.attendees)
                .filter((x) => x.type === "INTERVIEWER" && !x.feedback)
                .map((x) => (
                  <Button
                    key={x.id}
                    disabled={a.busy}
                    onClick={() =>
                      void a.run(async () => {
                        const v = await api(
                          `/interviews/${i.id}/feedback-links`,
                          "POST",
                          { attendeeIds: [x.id] },
                        );
                        if (list(v).some((x) => x.status !== "SENT"))
                          throw new Error(
                            "Trạng thái gửi chưa xác định",
                          );
                      })
                    }
                  >
                    Gửi feedback: {x.email}
                  </Button>
                ))}
          </div>
        )}
      </Panel>
    );
  }

  return (
    <>
      <Head title="Lịch phỏng vấn" sub="Lịch phỏng vấn và đánh giá" />
      <Msg a={a} />
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <form role="search" className="flex flex-wrap items-end gap-2" onSubmit={event => {
          const values = form(event);
          setPage(1);
          setSelected("");
          setSearch(values.search.trim());
        }}>
          <Field label="Tìm lịch phỏng vấn" name="search" type="search" required={false} maxLength={120}
            placeholder="Tên ứng viên, vị trí hoặc email" />
          <Button type="submit">Tìm</Button>
          {search && <Button type="reset" variant="secondary" onClick={() => {
            setSearch("");
            setSelected("");
            setPage(1);
          }}>Xóa tìm kiếm</Button>}
        </form>
        <div className="flex gap-2" role="group" aria-label="Chế độ hiển thị">
          <Button aria-pressed={view === "calendar"} variant={view === "calendar" ? "primary" : "secondary"}
            onClick={() => setView("calendar")}>Lịch tháng</Button>
          <Button aria-pressed={view === "list"} variant={view === "list" ? "primary" : "secondary"}
            onClick={() => { setSelected(""); setView("list"); }}>Danh sách</Button>
        </div>
      </div>
      {view === "calendar" ? (
        <Panel title={`Tháng ${monthNumber}/${year}`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Button variant="secondary" aria-label="Tháng trước" onClick={() => moveMonth(-1)}>‹</Button>
            <Button variant="secondary" onClick={() => { setSelected(""); setMonth(dayFormat.format(new Date()).slice(0, 7)); }}>Hôm nay</Button>
            <Button variant="secondary" aria-label="Tháng sau" onClick={() => moveMonth(1)}>›</Button>
            <span className="text-xs text-muted">Giờ Việt Nam</span>
          </div>
          <Data q={calendar}>{data => <>
            {!list(data).length && <p className="text-sm text-muted">Tháng này chưa có lịch phù hợp.</p>}
            <InterviewCalendar month={month} rows={list(data)} onSelect={setSelected} />
          </>}</Data>
        </Panel>
      ) : (
        <Data q={result}>{data => <>
          {list(data.data).length ? list(data.data).map(interviewDetails) : <p className="text-sm text-muted">Không tìm thấy lịch phỏng vấn.</p>}
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>}</Data>
      )}
      <Dialog open={Boolean(selected)} onClose={() => setSelected("")} title="Chi tiết lịch phỏng vấn"
        className="!w-[min(100%_-_2rem,52rem)]"
        actions={<Button type="button" variant="secondary" onClick={() => setSelected("")}>Đóng</Button>}>
        <Msg a={a} />
        {selected && <Data q={interviewDetail}>{() => selectedInterview
          ? interviewDetails(selectedInterview)
          : <p className="text-sm text-muted">Không tìm thấy lịch phỏng vấn.</p>}</Data>}
      </Dialog>

      <Dialog open={Boolean(reschedule)} onClose={() => setReschedule(null)} title={attendeesOnly ? "Sửa người phỏng vấn" : "Đổi lịch phỏng vấn"}>
        <Msg a={a} />
        {reschedule && <form key={reschedule.id} className="grid gap-3" onSubmit={event => {
          const values = form(event);
          const interviewId = reschedule.id;
          void a.run(async () => {
            const result = await api(`/interviews/${interviewId}`, "PATCH", {
              ...(attendeesOnly ? {
                attendeesOnly: true, startAt: reschedule.startAt, endAt: reschedule.endAt,
                mode: reschedule.mode, location: reschedule.location ?? undefined,
              } : {
                startAt: iso(values.startAt), endAt: iso(values.endAt),
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                mode: values.mode, location: values.location || undefined,
              }),
              interviewerEmails: split(values.interviewers),
            });
            if (result.status !== "SUCCEEDED") throw new Error(`Chưa xác nhận được cập nhật lịch. Kiểm tra Google Calendar trước khi thử lại. Mã: ${result.operationId}`);
            setReschedule(null);
          });
        }}>
          {!attendeesOnly && <>
          <Field label="Bắt đầu" name="startAt" type="datetime-local" defaultValue={localDatetime(reschedule.startAt)} />
          <Field label="Kết thúc" name="endAt" type="datetime-local" defaultValue={localDatetime(reschedule.endAt)} />
          <Select label="Hình thức" name="mode" defaultValue={reschedule.mode} options={[["ONLINE", "Trực tuyến"], ["OFFLINE", "Tại văn phòng"]]} />
          <Field label="Địa điểm (bắt buộc khi phỏng vấn tại văn phòng)" name="location" required={false} defaultValue={reschedule.location ?? ""} />
          </>}
          <Field label="Email người phỏng vấn, cách nhau bằng dấu phẩy" name="interviewers" defaultValue={list(reschedule.attendees)
            .filter(attendee => attendee.type === "INTERVIEWER").map(attendee => attendee.email).join(", ")} />
          <p className="text-sm text-muted">{attendeesOnly ? "Giữ nguyên thời gian và Google Meet. Google Calendar sẽ thông báo thay đổi người tham dự." : "Google Calendar sẽ gửi lịch mới tới những người tham dự."}</p>
          <Button disabled={a.busy}>{attendeesOnly ? "Lưu người phỏng vấn" : "Lưu và gửi lịch mới"}</Button>
        </form>}
      </Dialog>
    </>
  );
}
