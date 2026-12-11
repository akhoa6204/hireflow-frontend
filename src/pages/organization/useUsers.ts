import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useState } from "react";
import { useData, useAction, usePagedData } from "../../hooks/useRequests";
import { list, form, opt } from "../../lib/format";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useUsers() {
  const u = useCurrentUser();
  const [filters, setFilters] = useState({ status: "", role: "", groupId: "", search: "" });
  const paged = usePagedData("/users", filters, u.role === "ADMIN");
  const summary = useData("/reports/accounts?summary=true", u.role === "ADMIN");
  const q = paged.result,
    g = useData("/groups", u.role === "ADMIN"),
    forms = useData("/forms/team?limit=100", u.role === "HR_LEAD"),
    a = useAction();

  function inviteUser(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    if (u.role !== "ADMIN" || a.busy) return;
    return a.run(async () => {
      const result = await api("/users/invitations", "POST", {
        fullName: b.fullName,
        email: b.email,
        role: b.role,
        ...(b.groupId ? { groupId: b.groupId } : {}),
      });
      if (result.delivery !== "SENT")
        throw new Error(
          "Chưa gửi được thư mời. Kiểm tra SMTP trước khi mời lại.",
        );
      return result;
    });
  }

  function deactivateUser(id: string) {
    return a.run(() => api(`/users/${id}/deactivate`, "POST"));
  }

  function setFilter(key: keyof typeof filters, value: string) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    paged.setPage(1);
  }

  return {
    u,
    q,
    page: paged.page,
    pages: paged.pages,
    total: paged.total,
    setPage: paged.setPage,
    filters,
    setFilter,
    summary,
    forms,
    a,
    inviteUser,
    deactivateUser,
    isAdmin: u.role === "ADMIN",
    groupOptions: opt(list(g.data), "name"),
  };
}
