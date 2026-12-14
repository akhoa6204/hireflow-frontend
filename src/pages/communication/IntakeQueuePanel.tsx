import { Chip, EmptyRow, Section, type Tone } from "../../components/erp";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { Data, Pagination } from "../../components/ui";
import type { Row } from "../../services/types";

import type { useInboxReview } from "./useInboxReview";

const statusTone: Record<string, Tone> = {
  PENDING_REVIEW: "amber",
  EXCEPTION: "red",
  RETRY: "red",
  PROCESSING: "blue",
};

function shortTime(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
}

export function intakeTitle(row: Row) {
  return row.payload?.person?.fullName || row.payload?.fullName || row.payload?.subject || displayLabel(row.source);
}

export function IntakeQueuePanel({ model }: { model: ReturnType<typeof useInboxReview> }) {
  const { q, page, pages, total, selected, setSelected, changePage } = model;

  return (
    <Section title="Hồ sơ tiếp nhận">
      <Data q={q}>
        {(v) =>
          list(v.data).length === 0 ? (
            <EmptyRow>Không có hồ sơ cần xử lý.</EmptyRow>
          ) : (
            <ul className="m-0 list-none p-0">
              {list(v.data).map((x: Row) => (
                <li key={x.id} className="border-b border-line">
                  <button
                    type="button"
                    aria-pressed={selected === x.id}
                    onClick={() => setSelected(x.id)}
                    className={
                      "block w-full cursor-pointer border-0 border-l-2 border-solid px-3 py-3 text-left text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent " +
                      (selected === x.id ? "border-accent bg-accent-soft" : "border-transparent bg-white")
                    }
                  >
                    <span className="block truncate text-sm font-semibold">{intakeTitle(x)}</span>
                    {x.payload?.subject && intakeTitle(x) !== x.payload.subject && (
                      <span className="mt-0.5 block truncate text-xs text-muted">{x.payload.subject}</span>
                    )}
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Chip tone="gray">{displayLabel(x.source)}</Chip>
                      <Chip tone={statusTone[x.status] ?? "gray"}>{displayLabel(x.status)}</Chip>
                      <span className="font-mono text-[11px] text-muted">{shortTime(x.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </Data>
      {pages > 1 && (
        <div className="mt-4">
          <Pagination page={page} pages={pages} total={total} onChange={changePage} />
        </div>
      )}
    </Section>
  );
}
