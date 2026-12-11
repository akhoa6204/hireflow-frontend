import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData, usePagedData } from "../../hooks/useRequests";
import { form, list } from "../../lib/format";
import { api } from "../../services/http";
import { jobOptions } from "./job-options";

export function useInboxReview() {
  const [search, setSearch] = useSearchParams();
  const tab = search.get("tab") ?? "review";
  const {
    result: q,
    page,
    pages,
    setPage,
    total,
  } = usePagedData(
    "/intakes",
    { pendingOnly: "true" },
    tab === "review",
    30_000,
  );
  const u = useCurrentUser(),
    jobs = useData("/jobs?limit=100"),
    a = useAction(),
    [selected, setSelected] = useState("");
  const rows = list(q.data?.data),
    r = rows.find((x) => x.id === selected);
  const options = jobOptions(list(jobs.data), u);
  const suggestions = list(r?.suggestedJobs);
  const savedJob = options.find(([id]) => id === r?.selectedJobGroupId)?.[0];
  const suggestedJob =
    suggestions.length === 1
      ? options.find(([id]) => id === suggestions[0].jobGroupId)?.[0]
      : undefined;
  const preferredJob = savedJob ?? suggestedJob ?? "";
  const needsRetry = r?.status === "RETRY" || r?.status === "EXCEPTION";
  const attachments = list(r?.emailMessage?.attachments);
  const savedAttachment = r?.payload?.attachmentIndex;
  const preferredAttachment =
    Number.isInteger(savedAttachment) && attachments[savedAttachment]
      ? String(savedAttachment)
      : "0";

  function approve(event: FormEvent<HTMLFormElement>) {
    const fields = form(event);
    if (!r) return;
    void a.run(() =>
      api(`/intakes/${r.id}/approve`, "POST", {
        jobGroupId: fields.jobGroupId,
        ...(fields.attachmentIndex
          ? { attachmentIndex: Number(fields.attachmentIndex) }
          : {}),
      }),
    );
  }

  function ignore() {
    if (r) void a.run(() => api(`/intakes/${r.id}/ignore`, "POST"));
  }

  function loadCv(preview: boolean) {
    return api<Blob>(
      `/intakes/${encodeURIComponent(r?.id ?? "")}/cv${preview ? "?preview=true" : ""}`,
      "GET",
      undefined,
      true,
      "blob",
    );
  }

  function changeTab(tab: string) {
    setSearch(tab === "review" ? {} : { tab }, { replace: true });
  }

  function changePage(next: number) {
    setSelected("");
    setPage(next);
  }

  return {
    tab,
    changeTab,
    q,
    page,
    total,
    pages,
    changePage,
    a,
    selected,
    setSelected,
    r,
    options,
    preferredJob,
    needsRetry,
    attachments,
    preferredAttachment,
    approve,
    ignore,
    loadCv,
  };
}
