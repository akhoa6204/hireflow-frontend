import {
  Button, Head, Pill
} from "../../components/ui";
import { fmt } from "../../lib/format";
import type { Row } from "../../services/types";

import type { useFormDetail } from "./useFormDetail";

export function FormOverview({ record, model }: {
  record: Row;
  model: ReturnType<typeof useFormDetail>;
}) {
  const { connected, mappings, action, editing, sync, copyLink, toggleEditing } = model;
  return (
    <div className="mb-[1.15rem] wrap-anywhere rounded-panel border border-line bg-linear-[120deg,var(--color-accent-soft),var(--color-surface)_75%] p-[clamp(1rem,3vw,2rem)]">
      <Head
        title={record.title || "Chi tiết biểu mẫu"}
        sub="Google Forms"
      />
      <dl className="m-0 mb-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-3 [&>div]:min-w-0 [&>div]:rounded-xl [&>div]:border [&>div]:border-line [&>div]:bg-surface [&>div]:px-4 [&>div]:py-3 [&_dt]:text-[0.825rem] [&_dt]:text-muted [&_dd]:m-0 [&_dd]:mt-[0.35rem] [&_dd]:font-[650]">
        <div>
          <dt>Trạng thái</dt>
          <dd>
            <Pill v={record.status} />
          </dd>
        </div>
        <div>
          <dt>Vị trí tuyển dụng</dt>
          <dd>
            {record.mode === "SINGLE_JOB"
              ? "Một vị trí"
              : `${mappings.length} ánh xạ`}
          </dd>
        </div>
        <div>
          <dt>Đồng bộ gần nhất</dt>
          <dd>
            {record.lastSyncAt
              ? fmt(record.lastSyncAt)
              : "Chưa đồng bộ"}
          </dd>
        </div>
      </dl>
      {record.lastError && (
        <p className="text-error">
          Lỗi đồng bộ · {record.lastError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {connected && (
          <>
            <Button
              type="button"
              disabled={action.busy}
              onClick={sync}
            >
              Đồng bộ ngay
            </Button>
            <Button
              type="button"
              variant="secondary"
              aria-expanded={editing}
              aria-controls={
                editing ? "form-mapping-editor" : undefined
              }
              onClick={toggleEditing}
            >
              {editing ? "Đóng chỉnh sửa" : "Sửa ánh xạ"}
            </Button>
          </>
        )}
        {record.responseUrl && (
          <Button
            type="button"
            variant="secondary"
            disabled={action.busy}
            onClick={copyLink}
          >
            Sao chép link ứng tuyển
          </Button>
        )}
      </div>
    </div>
  );
}
