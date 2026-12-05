import { useParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { api } from "../../services/http";

export function useGroupDetail() {
  const { id = "" } = useParams();
  const creating = id === "new";
  const resource = `/groups/${encodeURIComponent(id)}`;
  const query = useData(resource, !!id && !creating);
  const actor = useCurrentUser();
  const action = useAction();

  const canManage = actor.role === "ADMIN";
  const users = useData("/users?unassigned=true&limit=100", canManage);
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

  return {
    query,
    creating,
    saveGroup,
    action,
    canManage,
    users,
    availableMembers,
    canRemoveMember: (userId: string) =>
      actor.role === "ADMIN" && userId !== actor.id,
  };
}
