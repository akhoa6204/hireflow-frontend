import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { Button, Data, Panel, Pagination } from "../../components/ui";

import type { useInboxReview } from "./useInboxReview";

export function IntakeQueuePanel({ model }: { model: ReturnType<typeof useInboxReview> }) {
  const {
    q,
    page,
    pages,
    selected,
    setSelected,
    changePage,
  } = model;

  return (
    <Panel title="Hồ sơ tiếp nhận">
      <Data q={q}>
        {(v) =>
          list(v.data).length === 0 ? (
            <p className="text-sm text-muted">
              Không có hồ sơ cần xử lý.
            </p>
          ) : (
            list(v.data).map((x) => (
              <Button
                variant="secondary"
                aria-pressed={selected === x.id}
                className={
                  "block w-full p-[0.8rem] mb-[0.3rem] text-left text-ink [&_small]:block [&_small]:text-muted " +
                  (selected === x.id ? "bg-accent-soft" : "bg-[#f4f7fa]")
                }
                key={x.id}
                onClick={() => setSelected(x.id)}
              >
                <strong>
                  {x.payload?.subject ||
                    x.payload?.person?.fullName ||
                    x.payload?.fullName ||
                    displayLabel(x.source)}
                </strong>
                <small>
                  {displayLabel(x.source)} · {displayLabel(x.status)}
                </small>
              </Button>
            ))
          )
        }
      </Data>
      {pages > 1 && (
        <div className="mt-4">
          <Pagination
            page={page}
            pages={pages}
            onChange={changePage}
          />
        </div>
      )}
    </Panel>
  );
}
