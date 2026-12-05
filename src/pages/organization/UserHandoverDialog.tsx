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
      title="Bàn giao hồ sơ"
      actions={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setHandoverOpen(false)}
          >
            Đóng
          </Button>
          <Button type="submit" form={formId} disabled={action.busy}>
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
        <p className="text-sm text-muted">
          Người thay thế phải là chuyên viên tuyển dụng đang hoạt động trong
          cùng nhóm. Google Calendar và biểu mẫu cần được xử lý riêng.
        </p>
      </form>
    </Dialog>
  );
}
