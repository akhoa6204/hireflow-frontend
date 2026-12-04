import { useState } from "react";
import { useParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useAction, useData } from "../../hooks/useRequests";
import { api } from "../../services/http";

export function useGroupDetail() {
  const { id = "" } = useParams();
  const query = useData(`/groups/${encodeURIComponent(id)}`, !!id);
  const actor = useCurrentUser();
  const action = useAction();
  const [member, setMember] = useState<string>();

  function removeMember() {
    const userId = member;
    setMember(undefined);
    if (userId) {
      void action.run(() =>
        api(`/groups/${encodeURIComponent(id)}/members/${encodeURIComponent(userId)}`, "DELETE"),
      );
    }
  }

  return {
    query, action, member, setMember, removeMember,
    canRemoveMember: (userId: string) => actor.role === "ADMIN" && userId !== actor.id,
  };
}
