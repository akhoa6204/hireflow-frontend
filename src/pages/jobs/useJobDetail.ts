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
  const admin = u.role === "ADMIN";
  const own = Boolean(job) && (admin || (u.role === "HR_LEAD" && Boolean(u.groupId) &&
    !job.sharedAcrossGroups && (job.ownerId === u.id || list(job.groups)
      .some((allocation) => allocation.active && allocation.groupId === u.groupId))));
  const canAllocate = Boolean(job) && (admin || (u.role === "HR_LEAD" && job.ownerId === u.id));

  const options = useData(
    creating ? "/groups" : `/jobs/${id}/available-groups`,
    creating ? admin : canAllocate,
  );
  const groups: AvailableGroup[] = list(options.data);
  function transitionJob(status: string) {
    if (confirm(`Chuyển vị trí sang trạng thái “${displayLabel(status)}”?`)) {
      void a.run(() => api(`/jobs/${id}/transition`, "POST", { to: status }));
    }
  }

  return {
    id,
    own,
    canAllocate,
    q,
    a,
    creating,
    canCreate: admin || u.role === "HR_LEAD",
    admin,
    lead: u.role === "HR_LEAD",
    groupId: u.groupId ?? null,
    actorId: u.id,
    transitionJob,
    allocation: { options, groups },
  };
}
