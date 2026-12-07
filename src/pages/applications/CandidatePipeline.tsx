import { Panel, Select } from "../../components/ui";
import type { ReactNode } from "react";

export function CandidatePipeline({
  transferOptions,
  owner,
  onOwnerChange,
  busy,
  children,
}: {
  transferOptions: [string, string][];
  owner: string;
  onOwnerChange: (value: string) => void;
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <Panel title="Tiến trình tuyển dụng">
      {transferOptions.length > 0 && (
        <div className="max-w-lg">
          <Select
            label="Chuyển người phụ trách trong nhóm"
            value={owner}
            onChange={onOwnerChange}
            options={transferOptions}
            required={false}
            disabled={busy}
          />
        </div>
      )}
      {children}
    </Panel>
  );
}
