import { Head } from "../../components/ui";
import { InviteUserPanel } from "./InviteUserPanel";
import { OrganizationUsersTable } from "./OrganizationUsersTable";
import { TeamFormsPanel } from "./TeamFormsPanel";
import { useUsers } from "./useUsers";

export function Users() {
  const model = useUsers();
  return (
    <>
      <Head
        title={model.isAdmin ? "Tài khoản" : "Nhóm của tôi"}
        sub="Quản lý tài khoản và thành viên"
      />

      <InviteUserPanel model={model} />
      <OrganizationUsersTable model={model} />
      {model.u.role === "HR_LEAD" && <TeamFormsPanel model={model} />}
    </>
  );
}
