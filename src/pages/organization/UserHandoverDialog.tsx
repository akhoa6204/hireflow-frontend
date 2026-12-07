import { useId } from "react";
import { Button, Dialog, Select } from "../../components/ui";

import type { useUserDetail } from "./useUserDetail";

export function UserHandoverDialog({
  model,
}: {
  model: ReturnType<typeof useUserDetail>;
}) {
  const {
    action,
    handoverOpen,
    setHandoverOpen,
    handoverApplications,
    replacementOptions,
  } = model;

  const formId = useId();
  return (
    <Dialog
      open={handoverOpen}
      onClose={() => setHandoverOpen(false)}
      title="Bàn giao hồ sơ và lịch phỏng vấn"
      actions={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setHandoverOpen(false)}
          >
            Đóng
          </Button>
          <Button type="submit" form={formId} disabled={action.busy || replacementOptions.length === 0}>
            Xác nhận bàn giao
          </Button>
        </>
      }
    >
      <form id={formId} className="grid gap-3" onSubmit={handoverApplications}>
        <Select
          label="Người phụ trách thay thế"
          name="replacementUserId"
          options={replacementOptions}
        />
        {replacementOptions.length === 0 && (
          <p className="m-0 text-sm text-muted">Nhóm chưa có thành viên phù hợp để nhận hồ sơ.</p>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="transferJobs" />
          Bàn giao cả vị trí chưa đóng cho trưởng nhóm
        </label>
        <p className="text-sm text-muted">
          Người nhận đang hoạt động trong cùng nhóm sẽ nhận hồ sơ và lịch chờ xử lý. HireFlow chỉ thông báo cho người nhận.
        </p>
      </form>
    </Dialog>
  );
}
