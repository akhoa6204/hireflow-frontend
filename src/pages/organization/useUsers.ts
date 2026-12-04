import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData, useAction } from "../../hooks/useRequests";
import { list, form, opt } from "../../lib/format";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useUsers() {
  const u = useCurrentUser(),
    q = useData("/users?limit=100"),
    g = useData("/groups"),
    forms = useData("/forms/team?limit=100", u.role === "HR_LEAD"),
    a = useAction();

  function inviteUser(e: FormEvent<HTMLFormElement>) {
    const b = form(e);
    void a.run(async () => {
      const result = await api("/users/invitations", "POST", {
        fullName: b.fullName,
        email: b.email,
        role: u.role === "HR_LEAD" ? "RECRUITER" : b.role,
        ...((u.role === "HR_LEAD" ? u.groupId : b.groupId)
          ? { groupId: u.role === "HR_LEAD" ? u.groupId : b.groupId }
          : {}),
      });
      if (result.delivery !== "SENT")
        throw new Error(
          "Chưa gửi được thư mời. Kiểm tra SMTP trước khi mời lại.",
        );
      return result;
    });
  }

  function deactivateUser(id: string) {
    if (confirm("Vô hiệu hóa tài khoản?")) {
      void a.run(() => api(`/users/${id}/deactivate`, "POST"));
    }
  }

  return {
    u, q, forms, a, inviteUser, deactivateUser,
    isAdmin: u.role === "ADMIN",
    groupOptions: opt(list(g.data), "name"),
  };
}
