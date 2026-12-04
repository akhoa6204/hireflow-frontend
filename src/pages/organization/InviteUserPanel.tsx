import { roleLabels } from "../../lib/labels";
import {
  Button, Field, Panel, Select
} from "../../components/ui";

import type { useUsers } from "./useUsers";

export function InviteUserPanel({ model }: { model: ReturnType<typeof useUsers> }) {
  const {
    isAdmin,
    groupOptions,
    a,
    inviteUser,
  } = model;

  return (
    <Panel title="Mời nhân viên">
      <form
        className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
        onSubmit={inviteUser}
      >
        <Field label="Họ tên" name="fullName" />
        <Field label="Email" name="email" type="email" />
        {isAdmin && (
          <>
            <Select
              label="Vai trò"
              name="role"
              options={(["ADMIN", "HR_LEAD", "RECRUITER"] as const).map(
                (role) => [role, roleLabels[role]],
              )}
            />
            <Select
              label="Nhóm"
              name="groupId"
              required={false}
              options={groupOptions}
            />
          </>
        )}
        <Button disabled={a.busy}>Gửi lời mời</Button>
      </form>
    </Panel>
  );
}
