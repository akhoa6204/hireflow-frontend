import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeaderAction } from "../../components/layout/HeaderAction";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { roleLabels } from "../../lib/labels";
import { Field, Panel, Select } from "../../components/ui";

import { useUsers } from "./useUsers";

export function InviteUserPage() {
  const model = useUsers();
  const navigate = useNavigate();
  const formId = useId();
  const [dirty, setDirty] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const listPath = model.isAdmin ? "/users" : "/team";
  const { isAdmin, groupOptions, a, inviteUser } = model;

  return (
    <>
      <header className="mb-5">
        <h1 className="m-0 text-3xl font-bold tracking-tight">Tài khoản mới</h1>
        <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted">
          <span className="mr-1">Mời nhân viên qua email</span>
          <HeaderAction
            icon="save"
            label="Lưu và gửi lời mời"
            type="submit"
            form={formId}
            disabled={a.busy || !dirty}
          />
          <HeaderAction
            icon="logout"
            label="Thoát"
            disabled={a.busy}
            onClick={() => (dirty ? setConfirmExit(true) : navigate(listPath))}
          />
        </div>
      </header>
      <Panel title="Thông tin tài khoản">
        <form
          id={formId}
          className="grid gap-4 md:grid-cols-2"
          onChange={() => setDirty(true)}
          onSubmit={async (event) => {
            if (await inviteUser(event)) navigate(listPath, { replace: true });
          }}
        >
          <Field label="Họ tên" name="fullName" maxLength={120} />
          <Field label="Email" name="email" type="email" />
          {isAdmin && (
            <>
              <Select
                label="Vai trò"
                name="role"
                options={(["HR_LEAD", "RECRUITER"] as const).map(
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
        </form>
      </Panel>
      <ConfirmActionDialog
        open={confirmExit}
        title="Bỏ thay đổi chưa lưu?"
        confirmLabel="Bỏ thay đổi và thoát"
        danger
        autoFocusCancel
        onClose={() => setConfirmExit(false)}
        onConfirm={() => navigate(listPath)}
      >
        Thông tin vừa nhập sẽ bị mất khi bạn quay về danh sách.
      </ConfirmActionDialog>
    </>
  );
}
