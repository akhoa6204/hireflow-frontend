import { useData, useAction } from "../../hooks/useRequests";
import { list, form, opt } from "../../lib/format";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useGroups() {
  const q = useData("/groups"),
    users = useData("/users?limit=100"),
    a = useAction();

  function createGroup(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(() => api("/groups", "POST", b));
  }

  function addMember(e: FormEvent<HTMLFormElement>, groupId: string) {
    const b = form(e);
    void a.run(() =>
      api(`/groups/${groupId}/members/${b.uid}`, "PUT"),
    );
  }

  return {
    q, a, createGroup, addMember,
    availableMembers: opt(list(users.data).filter((user) => !user.groupId && user.role !== "ADMIN")),
  };
}
