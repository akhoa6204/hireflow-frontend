import { useState } from "react";
import { Button, Checkbox, Data, Field, Head, Msg, Panel } from "../../components/ui";
import { useAction, useData } from "../../hooks/useRequests";
import { api } from "../../services/http";
import { fmt } from "../../lib/format";

const tabs = [
  ["google", "Tích hợp Google"], ["cloudinary", "Cloudinary"], ["smtp", "SMTP"],
  ["company", "Thông tin công ty"], ["system", "Cài đặt hệ thống"],
] as const;
type Group = typeof tabs[number][0];
type Provider = "google" | "cloudinary" | "smtp";
type Value = string | number | boolean;
type Entry = {
  key: string; value: Value | null; description: string; isSensitive: boolean;
  dataType: "string" | "number" | "boolean"; source: "database" | "environment" | "default";
  configured: boolean; updatedAt: string | null; updatedBy: string | null;
};
type Status = Record<Provider, { enabled: boolean; configured: boolean }>;

function Settings({ group, rows, status }: { group: Group; rows: Entry[]; status?: Status }) {
  const action = useAction();
  const [testing, setTesting] = useState(false);
  const [draft, setDraft] = useState<Record<string, Value>>({});
  const [probe, setProbe] = useState<{ ok: boolean; message: string }>();
  const path = `/system-config/${group}`;
  const provider = group === "google" || group === "cloudinary" || group === "smtp" ? group : undefined;
  const readiness = provider && status?.[provider];
  const last = rows.filter(row => row.updatedAt).sort((a, b) => b.updatedAt!.localeCompare(a.updatedAt!))[0];
  function change(key: string, value: Value) {
    setDraft(current => ({ ...current, [key]: value }));
    setProbe(undefined);
  }

  return (
    <Panel title={tabs.find(([key]) => key === group)![1]}>
      {readiness && <p className="text-sm text-muted">{readiness.enabled
        ? readiness.configured ? "Đã có cấu hình" : "Chưa đủ cấu hình"
        : "Đã tắt tích hợp"}</p>}
      {group === "google" && <p className="rounded-lg bg-warning/10 p-3 text-sm">Đổi OAuth Client ID hoặc đường dẫn callback có thể yêu cầu HR kết nối Google lại.</p>}
      {group === "cloudinary" && <p className="rounded-lg bg-warning/10 p-3 text-sm">Nếu đổi cloud, cần chuyển các CV hiện có sang cloud mới trước khi lưu.</p>}
      <Msg a={action} />
      {probe && <p role={probe.ok ? "status" : "alert"} className={probe.ok ? "text-success" : "text-error"}>{probe.message}</p>}
      <form className="grid gap-4" onSubmit={event => {
        event.preventDefault();
        setProbe(undefined);
        void action.run(() => api(path, "PUT", { values: draft })).then(saved => {
          if (saved) setDraft({});
        });
      }}>
        {rows.map(row => {
          const value = draft[row.key] ?? row.value ?? "";
          return row.dataType === "boolean"
            ? <label key={row.key} className="flex items-center gap-2 text-sm">
                <Checkbox checked={Boolean(value)} onChange={event => change(row.key, event.target.checked)} /> {row.description}
              </label>
            : <Field key={row.key} label={row.description} required={false}
                type={row.isSensitive ? "password" : row.dataType === "number" ? "number" : "text"}
                min={row.dataType === "number" ? 1 : undefined} max={row.dataType === "number" ? 65535 : undefined}
                autoComplete={row.isSensitive ? "new-password" : "off"} value={value as string | number}
                placeholder={row.isSensitive && row.configured ? "Đã lưu · để trống để giữ nguyên" : undefined}
                onChange={value => change(row.key, row.dataType === "number" && value ? Number(value) : value)} />;
        })}
        {last && <p className="text-xs text-muted">Cập nhật lần cuối {fmt(last.updatedAt!)} · {last.updatedBy ?? "Nhập từ ENV"}</p>}
        <div className="flex flex-wrap gap-2">
          {provider && <Button type="button" variant="secondary" disabled={action.busy || testing} onClick={() => {
            setTesting(true);
            void api<{ ok: boolean; message: string }>(`${path}/test`, "POST", { values: draft })
              .then(setProbe)
              .catch((error: Error) => setProbe({ ok: false, message: error.message }))
              .finally(() => setTesting(false));
          }}>{testing ? "Đang kiểm tra…" : "Kiểm tra kết nối"}</Button>}
          <Button type="submit" disabled={action.busy || testing || !Object.keys(draft).length}>Lưu cấu hình</Button>
        </div>
      </form>
    </Panel>
  );
}

export function SystemConfigPage() {
  const [group, setGroup] = useState<Group>("google");
  const rows = useData(`/system-config/${group}`);
  const status = useData("/system-config/integrations/status");
  return <>
    <Head title="Cấu hình hệ thống" sub="Quản lý thông tin công ty và các dịch vụ tích hợp." />
    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Nhóm cấu hình">
      {tabs.map(([key, label]) => <Button key={key} type="button" aria-pressed={group === key}
        variant={group === key ? "primary" : "secondary"} onClick={() => setGroup(key)}>{label}</Button>)}
    </div>
    <Data q={rows}>{data => <Settings key={group} group={group} rows={data as Entry[]} status={status.data as Status | undefined} />}</Data>
  </>;
}
