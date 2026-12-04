import { Button, Data, Head } from "../../components/ui";
import { tabs, type Entry, type Status } from "./settings-model";
import { SettingsPanel } from "./SettingsPanel";
import { useSystemConfig } from "./useSystemConfig";

export function SystemConfigPage() {
  const { group, setGroup, rows, status } = useSystemConfig();
  return (
    <>
      <Head
        title="Cấu hình hệ thống"
        sub="Quản lý thông tin công ty và các dịch vụ tích hợp."
      />
      <div
        className="mb-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Nhóm cấu hình"
      >
        {tabs.map(([key, label]) => (
          <Button
            key={key}
            type="button"
            aria-pressed={group === key}
            variant={group === key ? "primary" : "secondary"}
            onClick={() => setGroup(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      <Data q={rows}>
        {(data) => (
          <SettingsPanel
            key={group}
            group={group}
            rows={data as Entry[]}
            status={status.data as Status | undefined}
          />
        )}
      </Data>
    </>
  );
}
