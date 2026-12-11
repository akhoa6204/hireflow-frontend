import type { FormEvent } from "react";
import { form, iso, splitEmails } from "../../lib/format";
import { api } from "../../services/http";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import type { Row } from "../../services/types";
import { dayFormat } from "./interview-display";
import { addDays, weekStart } from "./week";

export function useInterviews() {
  const u = useCurrentUser();
  const a = useAction();
  const [view, setView] = useState<"week" | "calendar" | "list">("week");
  const [week, setWeek] = useState(() => weekStart(Date.now()));
  const [focus, setFocus] = useState("");
  const [jobId, setJobId] = useState("");
  const [interviewerId, setInterviewerId] = useState("");
  const [month, setMonth] = useState(() =>
    dayFormat.format(new Date()).slice(0, 7),
  );
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const selected = params.get("interview") ?? "";
  function setSelected(id: string) {
    setParams(id ? { interview: id } : {}, { replace: true });
  }
  const [reschedule, setReschedule] = useState<Row | null>(null);
  const [attendeesOnly, setAttendeesOnly] = useState(false);
  const narrow = {
    ...(search ? { search } : {}),
    ...(jobId ? { jobId } : {}),
    ...(interviewerId ? { interviewerId } : {}),
  };
  const calendarQuery = new URLSearchParams({ month, ...narrow });
  const weekQuery = new URLSearchParams({
    from: new Date(week).toISOString(),
    to: new Date(addDays(week, 7)).toISOString(),
    ...narrow,
  });
  const weekly = useData(`/interviews?${weekQuery}`, view === "week");
  const jobs = useData("/jobs?limit=100&status=OPEN");
  const people = useData("/users?limit=100", u.role !== "RECRUITER");
  const calendar = useData(`/interviews?${calendarQuery}`, view === "calendar");
  const { result, page, pages, setPage, total } = usePagedData(
    "/interviews",
    { search, jobId, interviewerId },
    view === "list",
  );
  const interviewDetail = useData(
    `/interviews?interviewId=${encodeURIComponent(selected)}`,
    Boolean(selected),
  );
  const selectedInterview = list(interviewDetail.data)[0];
  const [year, monthNumber] = month.split("-").map(Number);
  function moveMonth(offset: number) {
    setSelected("");
    setMonth(
      new Date(Date.UTC(year, monthNumber - 1 + offset, 1))
        .toISOString()
        .slice(0, 7),
    );
  }

  function editInterview(interview: Row, onlyAttendees: boolean) {
    setSelected("");
    setAttendeesOnly(onlyAttendees);
    setReschedule(interview);
  }

  function saveInterview(event: FormEvent<HTMLFormElement>) {
    if (!reschedule) return;
    const values = form(event);
    const interviewId = reschedule.id;
    void a.run(async () => {
      const result = await api(`/interviews/${interviewId}`, "PATCH", {
        ...(attendeesOnly
          ? {
              attendeesOnly: true,
              startAt: reschedule.startAt,
              endAt: reschedule.endAt,
              mode: reschedule.mode,
              location: reschedule.location ?? undefined,
            }
          : {
              startAt: iso(values.startAt),
              endAt: iso(values.endAt),
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              mode: values.mode,
              location: values.location || undefined,
            }),
        interviewerEmails: splitEmails(values.interviewers),
      });
      if (result.status !== "SUCCEEDED")
        throw new Error(
          `Chưa xác nhận được cập nhật lịch. Kiểm tra Google Calendar trước khi thử lại. Mã: ${result.operationId}`,
        );
      setReschedule(null);
    });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    setPage(1);
    setSelected("");
    setSearch(values.search.trim());
  }

  function resetSearch() {
    setSearch("");
    setSelected("");
    setPage(1);
  }

  function goToCurrentMonth() {
    setSelected("");
    setMonth(dayFormat.format(new Date()).slice(0, 7));
  }

  function moveWeek(offset: number) {
    setFocus("");
    setWeek((current) => (offset === 0 ? weekStart(Date.now()) : addDays(current, offset * 7)));
  }

  function changeView(next: "week" | "calendar" | "list") {
    setSelected("");
    setView(next);
  }

  return {
    u,
    a,
    view,
    week,
    weekly,
    moveWeek,
    focus,
    setFocus,
    jobs,
    people,
    jobId,
    setJobId,
    interviewerId,
    setInterviewerId,
    setSearch,
    changeView,
    month,
    goToCurrentMonth,
    search,
    submitSearch,
    resetSearch,
    selected,
    setSelected,
    reschedule,
    setReschedule,
    attendeesOnly,
    calendar,
    result,
    page,
    total,
    pages,
    setPage,
    interviewDetail,
    selectedInterview,
    year,
    monthNumber,
    moveMonth,
    editInterview,
    saveInterview,
  };
}
