import { useState } from "react";
import { useParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { form, list } from "../../lib/format";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useUserDetail() {
  const { id = "" } = useParams();
  const actor = useCurrentUser();
  const query = useData(`/users/${encodeURIComponent(id)}`, !!id);
  const action = useAction();
  const users = useData("/users?limit=100");
  const [confirming, setConfirming] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [transferred, setTransferred] = useState<number>();

  function saveName(event: FormEvent<HTMLFormElement>) {
    const { fullName } = form(event);
    return action.run(() =>
      api(`/users/${encodeURIComponent(id)}`, "PATCH", {
        fullName,
      }),
    );
  }

  function handoverApplications(event: FormEvent<HTMLFormElement>) {
    const input = form(event);
    void action.run(async () => {
      const result = await api(
        `/users/${encodeURIComponent(id)}/handover`,
        "POST",
        input,
      );
      setTransferred(result.transferred);
      setHandoverOpen(false);
    });
  }

  function reactivateUser() {
    setConfirming(false);
    void action.run(() =>
      api(`/users/${encodeURIComponent(id)}/reactivate`, "POST"),
    );
  }

  return {
    actor,
    query,
    action,
    confirming,
    setConfirming,
    handoverOpen,
    setHandoverOpen,
    transferred,
    saveName,
    handoverApplications,
    reactivateUser,
    replacementOptions: list(users.data)
      .filter(
        (candidate) =>
          candidate.id !== query.data?.id &&
          candidate.groupId === query.data?.group?.id &&
          candidate.role === "RECRUITER" &&
          candidate.status === "ACTIVE",
      )
      .map((candidate): [string, string] => [candidate.id, candidate.fullName]),
  };
}
