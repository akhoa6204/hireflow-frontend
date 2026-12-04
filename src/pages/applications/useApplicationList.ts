import { useCurrentUser } from "../../hooks/useCurrentUser";
import { usePagedData } from "../../hooks/useRequests";
import { statuses } from "../../lib/format";
import { useState } from "react";
import {
  useSearchParams,
  useNavigate
} from "react-router-dom";

export function useApplicationList() {
  const user = useCurrentUser();
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();
  const requestedStage = params.get("stage") ?? "";
  const status = statuses.includes(requestedStage) ? requestedStage : "";
  const mine = params.get("mine") === "true";
  const navigate = useNavigate();
  const search = params.get("search") ?? "";
  const detailState = { applicationListSearch: params.toString() };
  const {
    result: q,
    page,
    pages,
    setPage,
  } = usePagedData("/applications", {
    status,
    search,
    ownerId: mine ? user.id : "",
  });

  function setFilter(key: string, value: string, replace = false) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
    setPage(1);
  }

  return {
    user,
    creating,
    setCreating,
    status,
    mine,
    navigate,
    search,
    detailState,
    q,
    page,
    pages,
    setPage,
    setFilter,
  };
}
