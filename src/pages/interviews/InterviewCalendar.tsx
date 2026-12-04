import type { Row } from "../../services/types";
import { dayFormat, timeFormat, interviewStyle } from "./interview-display";
export function InterviewCalendar({
  month,
  rows,
  onSelect,
}: {
  month: string;
  rows: Row[];
  onSelect: (id: string) => void;
}) {
  const [year, index] = month.split("-").map(Number);
  const leadingDays =
    (new Date(Date.UTC(year, index - 1, 1)).getUTCDay() + 6) % 7;
  const monthDays = new Date(Date.UTC(year, index, 0)).getUTCDate();
  const eventsByDay = new Map<string, Row[]>();
  for (const row of rows) {
    const day = dayFormat.format(new Date(row.startAt));
    const events = eventsByDay.get(day) ?? [];
    events.push(row);
    eventsByDay.set(day, events);
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-2xl grid-cols-7 overflow-hidden rounded-lg border border-line text-sm">
        {["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"].map(
          (label) => (
            <div
              key={label}
              className="bg-canvas p-2 text-center font-semibold text-muted"
            >
              {label}
            </div>
          ),
        )}
        {Array.from(
          { length: Math.ceil((leadingDays + monthDays) / 7) * 7 },
          (_, cell) => {
            const day = cell - leadingDays + 1;
            if (day < 1 || day > monthDays)
              return (
                <div
                  key={cell}
                  className="min-h-24 border-t border-line bg-canvas"
                />
              );
            const key = `${month}-${String(day).padStart(2, "0")}`;
            const today = dayFormat.format(new Date()) === key;
            return (
              <div
                key={cell}
                className="min-h-24 min-w-0 border-r border-t border-line p-1.5"
              >
                <time
                  dateTime={key}
                  aria-current={today ? "date" : undefined}
                  className={
                    today
                      ? "inline-block rounded-full bg-accent px-2 py-0.5 text-white font-semibold"
                      : "px-1 text-muted"
                  }
                >
                  {day}
                </time>
                {(eventsByDay.get(key) ?? []).map((row) => {
                  const time = timeFormat.format(new Date(row.startAt));
                  const name = row.application.candidate.fullName;
                  const style = interviewStyle(row.status);
                  return (
                    <button
                      key={row.id}
                      type="button"
                      title={`${time} · ${name} · ${style.label}`}
                      onClick={() => onSelect(row.id)}
                      className={`mt-1 grid w-full min-w-0 cursor-pointer rounded border-0 px-1.5 py-1 text-left text-xs hover:ring-1 focus-visible:outline-2 focus-visible:outline-accent ${style.color}`}
                    >
                      <span className="font-semibold">{time}</span>
                      <span className="truncate">{name}</span>
                      <span>{style.label}</span>
                    </button>
                  );
                })}
              </div>
            );
          },
        )}
      </div>
    </div>
  );
}
