import { displayLabel } from "../../lib/labels";
import { fmt } from "../../lib/format";
import { DataTable } from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateHistory({
  entries,
  separated = false,
}: {
  entries: Row[];
  separated?: boolean;
}) {
  return (
    <section
      className={separated ? "mt-5 border-t border-line pt-4" : undefined}
    >
      <h3 className="mb-3 text-sm font-semibold">Lịch sử và ghi chú</h3>
      <DataTable
        rows={entries}
        columns={[
          [
            "Giai đoạn",
            (h) =>
              h.from && h.from !== h.to
                ? `${displayLabel(h.from)} → ${displayLabel(h.to)}`
                : displayLabel(h.to),
          ],
          [
            "Ghi chú",
            (h) => (
              <span className="whitespace-pre-wrap wrap-anywhere">
                {h.reason}
              </span>
            ),
          ],
          ["Thời gian", (h) => fmt(h.createdAt)],
        ]}
      />
    </section>
  );
}
