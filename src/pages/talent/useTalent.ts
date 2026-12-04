import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { form, list } from "../../lib/format";
import { useState } from "react";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useTalent() {
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);
  const [reinvite, setReinvite] = useState<{
    id: string;
    jobId?: string;
  } | null>(null);
  const u = useCurrentUser(),
    a = useAction();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const {
    result: q,
    page,
    pages,
    setPage,
  } = usePagedData("/talent-pool", filters);
  const jobs = useData("/jobs?status=OPEN&assigned=true&limit=100");
  const jobOptions = list(jobs.data)
    .filter((job) => job.id !== reinvite?.jobId)
    .flatMap((job) =>
      list(job.groups)
        .filter((group) => group.groupId === u.groupId && group.active)
        .map(
          (group) =>
            [group.id, `${job.code} · ${job.title}`] as [string, string],
        ),
    );

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    setFilters(form(event));
    setPage(1);
  }

  function submitReinvite(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    if (!reinvite) return;
    const entryId = reinvite.id;
    void a.run(async () => {
      const result = await api(
        `/talent-pool/${entryId}/reinvite`,
        "POST",
        values,
      );
      setReinvite(null);
      if (result.status === "DUPLICATE")
        throw new Error(
          "Ứng viên đã có hồ sơ cho vị trí này. Hồ sơ hiện có được giữ nguyên.",
        );
    });
  }

  function revoke() {
    const id = pendingRevokeId;
    setPendingRevokeId(null);
    if (id) void a.run(() => api(`/talent-pool/${id}/revoke`, "POST"));
  }

  return {
    a, q, page, pages, setPage, reinvite, setReinvite, jobOptions,
    pendingRevokeId, setPendingRevokeId, applyFilters, submitReinvite, revoke,
    canRevoke: u.role === "HR_LEAD",
    filterJobOptions: list(jobs.data).map((job): [string, string] => [job.id, job.title]),
  };
}
