import { displayLabel } from "../../lib/labels";
import { fmt } from "../../lib/format";
import {
  Panel, DataTable
} from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateHistory({ entries }: {
  entries: Row[];
}) {
  return (
    <Panel title="Lịch sử">
      <DataTable
        rows={entries}
        columns={[
          ["Từ", (h) => displayLabel(h.from)],
          ["Đến", (h) => displayLabel(h.to)],
          ["Lý do", (h) => h.reason],
          ["Thời gian", (h) => fmt(h.createdAt)],
        ]}
      />
    </Panel>
  );
}
