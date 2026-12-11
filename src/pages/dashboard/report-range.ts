const OFFSET = 7 * 60 * 60 * 1000;
const DAY = 86_400_000;

export type ReportRange = "30d" | "quarter" | "year" | "custom";

/** "YYYY-MM-DD" of the Vietnam calendar day containing `time`. */
export function vietnamDate(time: number) {
  return new Date(time + OFFSET).toISOString().slice(0, 10);
}

function startOf(date: string) {
  return new Date(`${date}T00:00:00+07:00`).valueOf();
}

/** ISO bounds for a preset or custom range. `to` is exclusive (start of the day after). */
export function rangeBounds(range: ReportRange, now: number, custom: { from: string; to: string }) {
  const today = vietnamDate(now);
  const [year, month] = today.split("-").map(Number);
  let from = "";
  let to = today;
  if (range === "30d") from = vietnamDate(startOf(today) - 29 * DAY);
  else if (range === "quarter") from = `${year}-${String(month - ((month - 1) % 3)).padStart(2, "0")}-01`;
  else if (range === "year") from = `${year}-01-01`;
  else {
    from = custom.from;
    to = custom.to;
  }
  return {
    from: from ? new Date(startOf(from)).toISOString() : undefined,
    to: to ? new Date(startOf(to) + DAY).toISOString() : undefined,
    label: from && to ? `${from.split("-").reverse().join("/")} – ${to.split("-").reverse().join("/")}` : "",
  };
}
