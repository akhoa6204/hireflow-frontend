import { useNavigate } from "react-router-dom";
import { Button, Head } from "../../components/ui";
import { OrganizationUsersTable } from "./OrganizationUsersTable";
import { TeamMembers } from "./TeamMembers";
import { TeamFormsPanel } from "./TeamFormsPanel";
import { useUsers } from "./useUsers";

export function Users() {
  const model = useUsers();
  const navigate = useNavigate();
  if (!model.isAdmin) {
    const groupId = model.u.groupId ?? "";
    return (
      <>
        <TeamMembers key={groupId} groupId={groupId} />
        {model.u.role === "HR_LEAD" && groupId && <TeamFormsPanel model={model} />}
      </>
    );
  }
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
