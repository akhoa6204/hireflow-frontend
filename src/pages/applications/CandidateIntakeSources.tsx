import { displayLabel } from "../../lib/labels";
import { fmt } from "../../lib/format";
import {
  Panel,
  Pill, DataTable
} from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateIntakeSources({ intakes }: {
  intakes: Row[];
}) {
  return (
    <Panel title="Nguồn tiếp nhận">
      <DataTable
        rows={intakes}
        columns={[
          ["Nguồn", (intake) => displayLabel(intake.source)],
          ["Trạng thái", (intake) => <Pill v={intake.status} />],
          ["Tiếp nhận", (intake) => fmt(intake.createdAt)],
          ...(intakes.some((intake) => intake.manualNote)
            ? [
              [
                "Ghi chú",
                (intake: { manualNote?: string }) => (
                  <span className="whitespace-pre-wrap wrap-anywhere">
                    {intake.manualNote || "—"}
                  </span>
                ),
              ] as [
                string,
                (intake: {
                  manualNote?: string;
                }) => React.ReactNode,
              ],
            ]
            : []),
        ]}
      />
    </Panel>
  );
}
