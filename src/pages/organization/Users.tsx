import { useNavigate } from "react-router-dom";
import { Button, Head } from "../../components/ui";
import { OrganizationUsersTable } from "./OrganizationUsersTable";
import { TeamFormsPanel } from "./TeamFormsPanel";
import { useUsers } from "./useUsers";

export function Users() {
  const model = useUsers();
  const navigate = useNavigate();
  return (
    <>
      <Head title={model.isAdmin ? "Tài khoản" : "Nhóm của tôi"}>
        <Button type="button" onClick={() => navigate("/users/new")}>
          Tạo mới
        </Button>
      </Head>

      <OrganizationUsersTable model={model} />
      {model.u.role === "HR_LEAD" && <TeamFormsPanel model={model} />}
    </>
  );
}
