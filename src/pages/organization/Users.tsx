import { useNavigate } from "react-router-dom";
import { Button, Head } from "../../components/ui";
import { OrganizationUsersTable } from "./OrganizationUsersTable";
import { TeamMembers } from "./TeamMembers";
import { TeamFormsPanel } from "./TeamFormsPanel";
import { useUsers } from "./useUsers";

export function Users() {
  const model = useUsers();
  const navigate = useNavigate();
  if (model.u.role === "HR_LEAD") {
    const groupId = model.u.groupId ?? "";
    return (
      <>
        <TeamMembers key={groupId} groupId={groupId} />
        <TeamFormsPanel model={model} />
      </>
    );
  }
  if (!model.isAdmin) return null;
  return (
    <>
      <Head title="Tài khoản">
        <Button type="button" onClick={() => navigate("/users/new")}>
          Tạo mới
        </Button>
      </Head>

      <OrganizationUsersTable model={model} />
    </>
  );
}
