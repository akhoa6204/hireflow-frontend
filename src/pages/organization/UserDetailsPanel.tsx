import { roleLabels } from "../../lib/labels";
import {
  Button, Field, Panel,
  Pill
} from "../../components/ui";
import { fmt } from "../../lib/format";

import type { Row } from "../../services/types";
import type { useUserDetail } from "./useUserDetail";
import { UserHandoverDialog } from "./UserHandoverDialog";

export function UserDetailsPanel({ user, model }: {
  user: Row;
  model: ReturnType<typeof useUserDetail>;
}) {
  const { actor, action, saveName, setConfirming, transferred, setHandoverOpen } = model;
  return (
    <Panel title={user.fullName}>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-muted">Email</dt>
          <dd className="m-0">{user.email}</dd>
        </div>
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
          <dt className="text-muted">Trạng thái</dt>
          <dd className="m-0">
            <Pill v={user.status} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Ngày tạo</dt>
          <dd className="m-0">{fmt(user.createdAt)}</dd>
        </div>
      </dl>
      {actor.role === "ADMIN" && (
        <form
          className="mt-4 grid max-w-md gap-3"
          onSubmit={saveName}
        >
          <Field
            label="Họ tên"
            name="fullName"
            defaultValue={user.fullName}
            maxLength={120}
          />
          <Button disabled={action.busy}>Lưu họ tên</Button>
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
        <div className="mt-4 grid gap-2">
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
