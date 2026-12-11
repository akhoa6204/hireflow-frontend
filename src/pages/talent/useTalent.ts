import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { form, list } from "../../lib/format";
import { useState } from "react";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useTalent() {
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);
  const a = useAction();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const {
    result: q,
    page,
    pages,
    setPage,
    total,
  } = usePagedData("/talent-pool", filters);
  const jobs = useData("/jobs?status=OPEN&assigned=true&limit=100");
  function applyFilters(event: FormEvent<HTMLFormElement>) {
    setFilters(form(event));
    setPage(1);
  }

  function revoke() {
    const id = pendingRevokeId;
    setPendingRevokeId(null);
    if (id) void a.run(() => api(`/talent-pool/${id}/revoke`, "POST"));
  }

  return {
    q,
    page,
    total,
    pages,
    setPage,
    pendingRevokeId,
    setPendingRevokeId,
    applyFilters,
    revoke,
    filterJobOptions: list(jobs.data).map((job): [string, string] => [
      job.id,
      job.title,
    ]),
  };
}
