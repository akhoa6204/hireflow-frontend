import { Chip, Eyebrow } from "../../components/erp";
import { Data } from "../../components/ui";
import { readiness, tabs, type Entry, type Group, type Provider, type Status } from "./settings-model";
import { SettingsPanel } from "./SettingsPanel";
import { useSystemConfig } from "./useSystemConfig";

const providers: [Provider, string][] = [["google", "Google"], ["cloudinary", "Cloudinary"], ["smtp", "SMTP"]];

export function SystemConfigPage() {
  const { group, setGroup, rows, status } = useSystemConfig();
  const states = status.data as Status | undefined;

  return (
    <div className="grid gap-5">
      <header>
        <Eyebrow>Quản trị · Cấu hình</Eyebrow>
        <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Cấu hình hệ thống</h1>
        <p className="m-0 mt-1 text-sm text-muted">Thông tin công ty và các dịch vụ tích hợp dùng chung cho toàn hệ thống.</p>
      </header>

      <dl className="m-0 grid grid-cols-1 border-y border-accent sm:grid-cols-3">
        {providers.map(([key, label]) => {
          const [tone, text] = readiness(states?.[key]);
          return (
            <div key={key} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
              <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{label}</dt>
              <dd className="m-0"><Chip tone={tone}>{text}</Chip></dd>
            </div>
          );
        })}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Nhóm cấu hình" className="flex gap-1 overflow-x-auto border-b border-line lg:grid lg:gap-0 lg:border-b-0 lg:border-l">
          {tabs.map(([key, label]) => {
            const provider = providers.find(([id]) => id === key)?.[0];
            const [tone] = provider ? readiness(states?.[provider]) : ["gray"];
            return (
              <button
                key={key}
                type="button"
                aria-current={group === key ? "page" : undefined}
                onClick={() => setGroup(key as Group)}
                className="-mb-px flex shrink-0 cursor-pointer items-center justify-between gap-3 whitespace-nowrap border-0 border-b-2 border-solid border-transparent bg-transparent px-3 py-2.5 text-left text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink lg:mb-0 lg:-ml-px lg:border-b-0 lg:border-l-2"
              >
                {label}
                {provider && (
                  <span aria-hidden="true" className={`size-2 shrink-0 ${tone === "green" ? "bg-accent" : tone === "amber" ? "bg-amber-500" : "bg-slate-300"}`} />
                )}
              </button>
            );
          })}
        </nav>
        <Data q={rows}>
          {(data) => <SettingsPanel key={group} group={group} rows={data as Entry[]} status={states} />}
        </Data>
      </div>
    </div>
  );
}
