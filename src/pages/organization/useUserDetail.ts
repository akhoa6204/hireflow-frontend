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
  const groupId = query.data?.group?.id;
  const group = useData(`/groups/${encodeURIComponent(groupId ?? "")}`, Boolean(groupId));
  const [confirming, setConfirming] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [transferred, setTransferred] = useState<number>();
  const [interviewsTransferred, setInterviewsTransferred] = useState<number>();
  const [jobsTransferred, setJobsTransferred] = useState<number>();

  function saveDetails(event: FormEvent<HTMLFormElement>) {
    const { fullName, role } = form(event);
    return action.run(() =>
      api(`/users/${encodeURIComponent(id)}`, "PATCH", {
        fullName,
        ...(role ? { role } : {}),
      }),
    );
  }

  function handoverApplications(event: FormEvent<HTMLFormElement>) {
    const input = form(event);
    void action.run(async () => {
      const result = await api(
        `/users/${encodeURIComponent(id)}/handover`,
        "POST",
        { replacementUserId: input.replacementUserId, transferJobs: input.transferJobs === "on" },
      );
      setTransferred(result.transferred);
      setJobsTransferred(result.jobsTransferred);
      setInterviewsTransferred(result.interviewsTransferred);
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
    jobsTransferred,
    interviewsTransferred,
    saveDetails,
    handoverApplications,
    reactivateUser,
    replacementOptions: list(group.data?.users)
      .filter(
        (candidate) =>
          candidate.id !== query.data?.id &&
          candidate.groupId === query.data?.group?.id &&
          (candidate.role === "RECRUITER" || candidate.role === "HR_LEAD") &&
          candidate.status === "ACTIVE",
      )
      .map((candidate): [string, string] => [candidate.id, candidate.fullName]),
  };
}
