import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, usePagedData } from "../../hooks/useRequests";
import { api } from "../../services/http";
import { list } from "../../lib/format";

export type JobStatus = "OPEN" | "ON_HOLD" | "CLOSED" | "DRAFT";

export type JobSummary = {
  statuses: Partial<Record<JobStatus, number>>;
  openJobs: number;
  quota: number;
  hired: number;
  pipeline: number;
  nearDeadline: number;
  unassigned: number | null;
};

export function useJobList() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const recruiter = user.role === "RECRUITER";
  const [status, setStatus] = useState<JobStatus>("OPEN");
  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [deadline, setDeadline] = useState("");
  const [mine, setMine] = useState(recruiter);
  const mineFlag = mine ? "true" : "";
  const filters = { status, search, groupId, ownerId, deadline, mine: mineFlag, includeStats: "true" };
  const summary = useData(`/jobs/summary${mine ? "?mine=true" : ""}`);
  const groups = useData("/groups", user.role === "ADMIN");
  const owners = useData("/users?limit=100", user.role === "ADMIN");
  const paged = usePagedData("/jobs", filters);

  async function exportRows() {
    const query = new URLSearchParams({ limit: "100", page: "1", includeStats: "true" });
    for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
    const result = await api<unknown>(`/jobs?${query}`);
    return list(result);
  }

  function reset<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      paged.setPage(1);
    };
  }

  return {
    navigate,
    user,
    recruiter,
    summary,
    groups,
    owners,
    ...paged,
    exportRows,
    filters: { status, search, groupId, ownerId, deadline, mine },
    set: {
      status: reset(setStatus),
      search: reset(setSearch),
      groupId: reset(setGroupId),
      ownerId: reset(setOwnerId),
      deadline: reset(setDeadline),
      mine: reset(setMine),
    },
  };
}
