import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { useParams } from "react-router-dom";

type AvailableGroup = { id: string; name: string };

export function useJobDetail() {
  const { id } = useParams(),
    u = useCurrentUser(),
    q = useData("/jobs/" + id, id !== "new"),
    a = useAction();
  const creating = id === "new";
  const job = q.data;
  const own = job?.ownerId === u.id;
  const canAllocate = Boolean(job) && (own || u.role === "ADMIN");

  const options = useData(
    creating ? "/groups" : `/jobs/${id}/available-groups`,
    creating ? u.role === "HR_LEAD" : canAllocate,
  );
  const groups: AvailableGroup[] = list(options.data);
  function transitionJob(status: string) {
    if (confirm(`Chuyển vị trí sang trạng thái “${displayLabel(status)}”?`)) {
      void a.run(() => api(`/jobs/${id}/transition`, "POST", { to: status }));
    }
  }

  function duplicateJob() {
    void a.run(() => api(`/jobs/${id}/duplicate`, "POST"));
  }

  return {
    id,
    own,
    canAllocate,
    q,
    a,
    creating,
    canCreate: u.role === "HR_LEAD",
    transitionJob,
    duplicateJob,
    allocation: { options, groups },
  };
}
