import { useSearchParams, useNavigate } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, usePagedData } from "../../hooks/useRequests";
import { statuses } from "../../lib/format";

const DAY = 24 * 60 * 60 * 1000;
export const dayOptions: [string, string][] = [
  ["7", "7 ngày"],
  ["30", "30 ngày"],
  ["90", "90 ngày"],
];

export type ApplicationSummary = {
  statuses: Partial<Record<string, number>>;
  total: number;
  mine: number;
  stale: number;
  staleDays: number;
};

export function useApplicationList() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) ?? "";
  const requestedStage = get("stage");
  const status = statuses.includes(requestedStage) ? requestedStage : "";
  const mine = get("mine") === "true";
  const stale = get("stale") === "true";
  const view = get("view") === "pipeline" ? "pipeline" : "list";
  const search = get("search");
  const jobId = get("jobId");
  const source = get("source");
  const ownerId = get("ownerId");
  const days = dayOptions.some(([value]) => value === get("days")) ? get("days") : "";
  const from = days ? new Date(Math.floor(Date.now() / DAY) * DAY - Number(days) * DAY).toISOString() : "";
  const lead = user.role === "HR_LEAD";

  const shared = { search, jobId, source, from };
  const filters = {
    ...shared,
    status,
    stale: stale ? "true" : "",
    ownerId: lead && mine ? user.id : lead ? ownerId : "",
    sort: get("sort"),
  };
  const summaryQuery = new URLSearchParams(Object.entries(shared).filter(([, value]) => value));
  const summary = useData(`/applications/summary?${summaryQuery}`, view === "list");
  const jobs = useData("/jobs?limit=100&status=OPEN");
  const people = useData("/users?limit=100", user.role !== "RECRUITER");
  const paged = usePagedData("/applications", filters, view === "list");

  function setFilters(changes: Record<string, string>, replace = false) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (changes.mine) next.delete("ownerId");
    if (changes.ownerId) next.delete("mine");
    setParams(next, { replace });
    paged.setPage(1);
  }

  function setFilter(key: string, value: string, replace = false) {
    setFilters({ [key]: value }, replace);
  }

  return {
    user,
    lead,
    navigate,
    view,
    filters: { status, mine, stale, search, jobId, source, ownerId, days, sort: get("sort") },
    query: filters,
    detailState: { applicationListSearch: params.toString() },
    summary,
    jobs,
    people,
    ...paged,
    setFilter,
    setFilters,
  };
}
