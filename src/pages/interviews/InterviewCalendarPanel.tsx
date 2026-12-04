import { list } from "../../lib/format";
import {
  Button,
  Data, Panel
} from "../../components/ui";
import { InterviewCalendar } from "./InterviewCalendar";

import type { useInterviews } from "./useInterviews";

export function InterviewCalendarPanel({ model }: { model: ReturnType<typeof useInterviews> }) {
  const {
    month,
    monthNumber,
    year,
    moveMonth,
    goToCurrentMonth,
    calendar,
    setSelected,
  } = model;

  return (
    <Panel title={`Tháng ${monthNumber}/${year}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          aria-label="Tháng trước"
          onClick={() => moveMonth(-1)}
        >
          ‹
        </Button>
        <Button
          variant="secondary"
          onClick={goToCurrentMonth}
        >
          Hôm nay
        </Button>
        <Button
          variant="secondary"
          aria-label="Tháng sau"
          onClick={() => moveMonth(1)}
        >
          ›
        </Button>
        <span className="text-xs text-muted">Giờ Việt Nam</span>
      </div>
      <Data q={calendar}>
        {(data) => (
          <>
            {!list(data).length && (
              <p className="text-sm text-muted">
                Tháng này chưa có lịch phù hợp.
              </p>
            )}
            <InterviewCalendar
              month={month}
              rows={list(data)}
              onSelect={setSelected}
            />
          </>
        )}
      </Data>
    </Panel>
  );
}
