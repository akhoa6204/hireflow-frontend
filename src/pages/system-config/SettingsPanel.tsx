import { Button, Panel } from "../../components/ui";
import { fmt } from "../../lib/format";
import { tabs, type Entry, type Group, type Status } from "./settings-model";
import { SettingsField } from "./SettingsField";
import { useSettingsForm } from "./useSettingsForm";

export function SettingsPanel({
  group,
  rows,
  status,
}: {
  group: Group;
  rows: Entry[];
  status?: Status;
}) {
  const { action, draft, testing, provider, last, change, save, testConnection } =
    useSettingsForm(group, rows);
  const readiness = provider && status?.[provider];

  return (
    <Panel title={tabs.find(([key]) => key === group)![1]}>
      {readiness && (
        <p className="text-sm text-muted">
          {readiness.enabled
            ? readiness.configured
              ? "Đã có cấu hình"
              : "Chưa đủ cấu hình"
            : "Đã tắt tích hợp"}
        </p>
      )}
      {group === "google" && (
        <p className="rounded-lg bg-warning/10 p-3 text-sm">
          Đổi OAuth Client ID hoặc đường dẫn callback có thể yêu cầu HR kết nối
          Google lại.
        </p>
      )}
      {group === "cloudinary" && (
        <p className="rounded-lg bg-warning/10 p-3 text-sm">
          Nếu đổi cloud, cần chuyển các CV hiện có sang cloud mới trước khi lưu.
        </p>
      )}

      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        {rows.map((row) => (
          <SettingsField
            key={row.key}
            row={row}
            value={draft[row.key] ?? row.value ?? ""}
            onChange={(value) => change(row.key, value)}
          />
        ))}
        {last && (
          <p className="text-xs text-muted">
            Cập nhật lần cuối {fmt(last.updatedAt!)} ·{" "}
            {last.updatedBy ?? "Nhập từ ENV"}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {provider && (
            <Button
              type="button"
              variant="secondary"
              disabled={action.busy || testing}
              onClick={() => void testConnection()}
            >
              {testing ? "Đang kiểm tra…" : "Kiểm tra kết nối"}
            </Button>
          )}
          <Button
            type="submit"
            disabled={action.busy || testing || !Object.keys(draft).length}
          >
            Lưu cấu hình
          </Button>
        </div>
      </form>
    </Panel>
  );
}
