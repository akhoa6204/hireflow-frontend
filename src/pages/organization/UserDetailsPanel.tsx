import { Section } from "../../components/erp";
import type { FormEventHandler } from "react";
import { roleLabels } from "../../lib/labels";
import { Button, Field, Select } from "../../components/ui";
import { fmt } from "../../lib/format";

import type { Row } from "../../services/types";
import type { useUserDetail } from "./useUserDetail";
import { UserHandoverDialog } from "./UserHandoverDialog";

export function UserDetailsPanel({
  user,
  model,
  formId,
  name,
  onNameChange,
  role,
  canEditRole,
  onRoleChange,
  onSave,
}: {
  user: Row;
  formId: string;
  name: string;
  onNameChange: (value: string) => void;
  role: string;
  canEditRole: boolean;
  onRoleChange: (value: string) => void;
  onSave: FormEventHandler<HTMLFormElement>;
  model: ReturnType<typeof useUserDetail>;
}) {
  const { actor, action, setConfirming, transferred, jobsTransferred, interviewsTransferred, setHandoverOpen } = model;
  const canHandover = user.group?.id && (
    user.role === "RECRUITER" ||
    (user.role === "HR_LEAD" && (actor.role === "ADMIN" || actor.id === user.id))
  );
  return (
    <Section title="Thông tin tài khoản">
      <div className="pt-4">
      <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {!canEditRole && (
          <div>
            <dt className="text-muted">Vai trò</dt>
            <dd className="m-0">
              {roleLabels[user.role as keyof typeof roleLabels]}
            </dd>
          </div>
        )}
        <div>
          <dt className="text-muted">Nhóm</dt>
          <dd className="m-0">{user.group?.name ?? "Chưa có nhóm"}</dd>
        </div>
        <div>
          <dt className="text-muted">Ngày tạo</dt>
          <dd className="m-0">{fmt(user.createdAt)}</dd>
        </div>
      </dl>
      {actor.role === "ADMIN" && (
        <form id={formId} className="mt-4 grid max-w-md gap-4" onSubmit={onSave}>
          <Field
            label="Họ tên"
            name="fullName"
            value={name}
            onChange={onNameChange}
            disabled={action.busy}
            maxLength={120}
          />
          {canEditRole && (
            <Select
              label="Vai trò"
              name="role"
              value={role}
              onChange={onRoleChange}
              disabled={action.busy}
              options={[
                ["RECRUITER", roleLabels.RECRUITER],
                ["HR_LEAD", roleLabels.HR_LEAD],
              ]}
            />
          )}
          {user.groupId && user.role !== "ADMIN" && (
            <p className="m-0 text-sm text-muted">Chỉ đổi được vai trò khi tài khoản chưa thuộc nhóm.</p>
          )}
        </form>
      )}
      {actor.role === "ADMIN" && user.status === "DEACTIVATED" && (
        <Button
          type="button"
          className="mt-4"
          disabled={action.busy}
          onClick={() => setConfirming(true)}
        >
          Kích hoạt lại
        </Button>
      )}
      {canHandover && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {transferred !== undefined && (
            <p role="status">Đã bàn giao {transferred} hồ sơ{jobsTransferred === undefined ? "" : `, ${jobsTransferred} vị trí`}{interviewsTransferred ? ` và ${interviewsTransferred} lịch phỏng vấn` : ""}.</p>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => setHandoverOpen(true)}
          >
            Bàn giao hồ sơ và lịch phỏng vấn
          </Button>
          <UserHandoverDialog model={model} />
        </div>
      )}
      </div>
    </Section>
  );
}
