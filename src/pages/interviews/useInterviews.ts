import type { FormEvent } from "react";
import { form, iso, split } from "../../lib/format";
import { api } from "../../services/http";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import type { Row } from "../../services/types";
import { dayFormat } from "./interview-display";

export function useInterviews() {
  const u = useCurrentUser();
  const a = useAction();
  const [view, setView] = useState<"calendar" | "list">("calendar");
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
  const calendarQuery = new URLSearchParams({
    month,
    ...(search ? { search } : {}),
  });
  const calendar = useData(`/interviews?${calendarQuery}`, view === "calendar");
  const { result, page, pages, setPage } = usePagedData(
    "/interviews",
    { search },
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
      const result = await api(
        `/interviews/${interviewId}`,
        "PATCH",
        {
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
              timezone:
                Intl.DateTimeFormat().resolvedOptions().timeZone,
              mode: values.mode,
              location: values.location || undefined,
            }),
          interviewerEmails: split(values.interviewers),
        },
      );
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

  function changeView(next: "calendar" | "list") {
    setSelected("");
    setView(next);
  }

  return {
    u,
    a,
    view,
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
