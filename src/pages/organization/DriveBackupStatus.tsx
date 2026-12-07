import { Button } from "../../components/ui";
import { useAction, useData } from "../../hooks/useRequests";
import { api } from "../../services/http";

export function DriveBackupStatus({ groupId }: { groupId?: string }) {
  const prefix = groupId ? `/google/groups/${encodeURIComponent(groupId)}` : "/google";
  const status = useData(`${prefix}/drive-backup-status`, true, 30_000);
  const retry = useAction();
  const summary = status.data;
  if (status.isError) return <p role="alert">Không tải được trạng thái sao lưu Drive.</p>;
  if (!summary) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {summary.connection === "disconnected" && <span>Google Drive mất kết nối. CV vẫn lưu trên Cloudinary.</span>}
      {summary.connection === "disabled" && <span>Chưa bật sao lưu Drive</span>}
      <span>Đã sao lưu · <strong>{summary.completed}</strong></span>
      <span>Chờ sao lưu · <strong>{summary.pending}</strong></span>
      <span>Cần xử lý · <strong>{summary.failed}</strong></span>
      {summary.failed > 0 && summary.connection === "connected" && (
        <Button type="button" variant="secondary" disabled={retry.busy}
          onClick={() => void retry.run(() => api(`${prefix}/drive-backup-retry`, "POST"))}>
          Thử sao lưu lại
        </Button>
      )}
    </div>
  );
}
