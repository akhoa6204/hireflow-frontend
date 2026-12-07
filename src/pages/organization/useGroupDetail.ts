import { useParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";
import { api } from "../../services/http";

export function useGroupDetail(groupId?: string) {
  const params = useParams();
  const id = groupId ?? params.id ?? "";
  const creating = id === "new";
  const resource = `/groups/${encodeURIComponent(id)}`;
  const query = useData(resource, !!id && !creating);
  const actor = useCurrentUser();
  const action = useAction();

  const canManage = actor.role === "ADMIN";
  const isOwnTeamLead = actor.role === "HR_LEAD" && !!id && actor.groupId === id;
  const canManageMembers = canManage || isOwnTeamLead;
  const users = useData(
    canManage ? "/users?unassigned=true&limit=100" : `${resource}/available-members`,
    canManageMembers,
  );
  const availableMembers = list(users.data).filter(
    (user) => !user.groupId && user.role !== "ADMIN",
  );

  function saveGroup(values: {
    name: string;
    description: string;
    memberIds: string[];
    removeMemberIds: string[];
  }) {
    if (!canManage || action.busy || !values.name.trim()) return;
    return action.run(() =>
      api<{ id: string }>(
        creating ? "/groups" : resource,
        creating ? "POST" : "PATCH",
        values,
      ),
    );
  }

  function saveMembers(values: { memberIds: string[]; removeMemberIds: string[] }) {
    if (!isOwnTeamLead || action.busy) return;
    return action.run(() => api(resource, "PATCH", values));
  }

  return {
    query,
    saveMembers,
    canManageMembers,
    creating,
    saveGroup,
    action,
    canManage,
    users,
    availableMembers,
    canRemoveMember: (user: Row) =>
      user.id !== actor.id &&
      (canManage || (isOwnTeamLead && user.role === "RECRUITER")),
  };
}
