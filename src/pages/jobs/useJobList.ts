import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, usePagedData } from "../../hooks/useRequests";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function useJobList() {
  const navigate = useNavigate();
  const u = useCurrentUser();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [groupId, setGroupId] = useState("");
  const groupOptions = useData("/groups");
  const {
    result: q,
    page,
    pages,
    setPage,
  } = usePagedData("/jobs", { search, status, groupId });

  return {
    navigate,
    u,
    search,
    setSearch,
    status,
    setStatus,
    groupId,
    setGroupId,
    groupOptions,
    q,
    page,
    pages,
    setPage,
  };
}
