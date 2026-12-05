import type { FormEventHandler } from "react";
import { roleLabels } from "../../lib/labels";
import { Button, Field, Panel } from "../../components/ui";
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
  onSave,
}: {
  user: Row;
  formId: string;
  name: string;
  onNameChange: (value: string) => void;
  onSave: FormEventHandler<HTMLFormElement>;
  model: ReturnType<typeof useUserDetail>;
}) {
  const { actor, action, setConfirming, transferred, setHandoverOpen } = model;
  return (
    <Panel title="Thông tin tài khoản">
      <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="text-muted">Vai trò</dt>
          <dd className="m-0">
            {roleLabels[user.role as keyof typeof roleLabels]}
          </dd>
        </div>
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
        <form id={formId} className="mt-4 max-w-md" onSubmit={onSave}>
          <Field
            label="Họ tên"
            name="fullName"
            value={name}
            onChange={onNameChange}
            disabled={action.busy}
            maxLength={120}
          />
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
      {user.role === "RECRUITER" && user.group?.id && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {transferred !== undefined && (
            <p role="status">Đã bàn giao {transferred} hồ sơ.</p>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => setHandoverOpen(true)}
          >
            Bàn giao hồ sơ đang xử lý
          </Button>
          <UserHandoverDialog model={model} />
        </div>
      )}
    </Panel>
  );
}
