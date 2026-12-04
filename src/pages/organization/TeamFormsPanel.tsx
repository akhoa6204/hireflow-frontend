import { fmt, list } from "../../lib/format";
import {
  Data, Panel,
  Pill, DataTable
} from "../../components/ui";

import type { useUsers } from "./useUsers";

export function TeamFormsPanel({ model }: { model: ReturnType<typeof useUsers> }) {
  const {
    forms,
  } = model;

  return (
    <Panel title="Biểu mẫu của nhóm">
      <Data q={forms}>
        {(data) => (
          <DataTable
            rows={list(data)}
            columns={[
              ["Form", (record) => record.title],
              [
                "Người phụ trách",
                (record) => record.googleAccount?.user?.fullName,
              ],
              ["Trạng thái", (record) => <Pill v={record.status} />],
              ["Đồng bộ lần cuối", (record) => fmt(record.lastSyncAt)],
              ["Lỗi", (record) => record.lastError ?? "—"],
            ]}
          />
        )}
      </Data>
    </Panel>
  );
}
