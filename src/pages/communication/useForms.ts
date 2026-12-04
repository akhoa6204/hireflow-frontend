import { jobOptions } from "./job-options";
import { useState, type FormEvent } from "react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { form, list } from "../../lib/format";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

export function useForms() {
  const u = useCurrentUser(),
    q = useData("/forms"),
    jobs = useData("/jobs?limit=100"),
    a = useAction(),
    [url, setUrl] = useState(""),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [inspectedForm, setInspectedForm] = useState<Row | null>(null),
    [mode, setMode] = useState("SINGLE_JOB"),
    [jobQuestion, setJobQuestion] = useState("");
  const questions = list(inspectedForm?.items)
    .filter((x) => x.questionItem?.question)
    .map((x) => ({
      id: x.questionItem.question.questionId,
      title: x.title,
      q: x.questionItem.question,
    }));
  const choices = list(
    questions.find((x) => x.id === jobQuestion)?.q.choiceQuestion?.options,
  );

  function inspectForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInspectedForm(null);
    setJobQuestion("");
    void a.run(async () =>
      setInspectedForm(await api("/forms/inspect", "POST", { editUrl: url })),
    );
  }

  function connectForm(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    if (!inspectedForm) return;
    void a.run(async () => {
      await api("/forms", "POST", {
        externalId: inspectedForm.formId,
        mode,
        fieldMapping: {
          fullName: b.fullName,
          email: b.email,
          cv: b.cv,
          ...(b.phone ? { phone: b.phone } : {}),
          ...(mode === "MULTIPLE_JOBS" ? { job: jobQuestion } : {}),
        },
        jobMappings:
          mode === "SINGLE_JOB"
            ? [{ optionValue: "__SINGLE__", jobGroupId: b.single }]
            : choices.map((x, i) => ({
              optionValue: x.value,
              jobGroupId: b["map" + i],
            })),
        ...(inspectedForm.responderUri ? { responseUrl: inspectedForm.responderUri } : {}),
      });
      setInspectedForm(null);
      setUrl("");
    });
  }

  const records = list(q.data);
  const needle = search.trim().toLocaleLowerCase("vi");
  const visible = records.filter((record) =>
    String(record.title ?? "").toLocaleLowerCase("vi").includes(needle),
  );
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, pages);
  const offset = (currentPage - 1) * pageSize;

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function copyLink(url: string) {
    void a.run(() => navigator.clipboard.writeText(url));
  }

  function disconnectForm(id: string) {
    if (confirm("Ngắt kết nối biểu mẫu?")) {
      void a.run(() => api(`/forms/${id}/disconnect`, "POST"));
    }
  }

  return {
    connection: {
      a, url, setUrl, inspectedForm, mode, setMode, jobQuestion,
      setJobQuestion, questions, choices, inspectForm, connectForm,
      availableJobs: jobOptions(list(jobs.data), u),
    },
    connectedForms: {
      q, search, setPage, currentPage, pages, busy: a.busy,
      recordCount: records.length,
      filteredCount: visible.length,
      pageRecords: visible.slice(offset, offset + pageSize),
      changeSearch, copyLink, disconnectForm,
    },
  };
}
