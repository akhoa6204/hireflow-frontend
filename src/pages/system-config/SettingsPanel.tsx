import { Button } from "../../components/ui";
import { Chip, Section } from "../../components/erp";
import { fmt } from "../../lib/format";
import { readiness as readinessChip, tabs, type Entry, type Group, type Status } from "./settings-model";
import { EmailLogoField } from "./EmailLogoField";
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
  const storage = status?.cloudinary;
  const rootFolder = rows.find((row) => row.key === "CLOUDINARY_ROOT_FOLDER");
  const folder = draft.CLOUDINARY_ROOT_FOLDER ?? rootFolder?.value;

  return (
    <Section title={tabs.find(([key]) => key === group)![1]}>
      <div className="grid gap-4 pt-4">
      {readiness && (
        <p className="m-0 text-sm">
          <Chip tone={readinessChip(readiness)[0]}>{readinessChip(readiness)[1]}</Chip>
        </p>
      )}
      {group === "google" && (
        <p className="m-0 border-l-2 border-amber-500 bg-amber-50 p-3 text-sm">
          Đổi OAuth Client ID hoặc đường dẫn callback có thể yêu cầu HR kết nối
          Google lại.
        </p>
      )}
      {group === "cloudinary" && (
        <div className="space-y-2 border border-line bg-white p-3 text-sm">
          {storage?.enabled && storage.configured && (
            <p className="m-0">
              Chế độ thư mục <strong>{storage.folderMode === "dynamic" ? "Dynamic" : storage.folderMode === "fixed" ? "Fixed" : "Chưa xác định"}</strong>
            </p>
          )}
          {folder && storage?.storageEnvironment && (
            <p className="m-0 break-all text-muted">
              CV mới được lưu vào <code>{folder}/{storage.storageEnvironment}/resumes/YYYY/MM</code>
            </p>
          )}
          <p className="m-0 text-muted">
            Đổi thư mục gốc chỉ áp dụng cho lần tải lên tiếp theo. Giữ nguyên cloud đang dùng để tiếp tục đọc CV cũ.
          </p>
        </div>
      )}

      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        {rows.map((row) => row.key === "COMPANY_EMAIL_LOGO" ? (
          <EmailLogoField
            key={row.key}
            value={String(draft[row.key] ?? row.value ?? "")}
            onChange={(value) => change(row.key, value)}
          />
        ) : (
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
      </div>
    </Section>
  );
}
