const OFFSET = 7 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

/** Monday 00:00 in Vietnam of the week containing `at`, as a UTC instant. */
export function weekStart(at: number) {
  const local = new Date(at + OFFSET);
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - OFFSET;
  return midnight - ((local.getUTCDay() + 6) % 7) * DAY;
}

export function addDays(at: number, days: number) {
  return at + days * DAY;
}

/** "yyyy-mm-dd" of the Vietnam calendar day. */
export function dayKey(at: number | string) {
  const local = new Date((typeof at === "string" ? Date.parse(at) : at) + OFFSET);
  return local.toISOString().slice(0, 10);
}

export function dayHeading(at: number) {
  const local = new Date(at + OFFSET);
  const names = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return `${names[local.getUTCDay()]} ${String(local.getUTCDate()).padStart(2, "0")}/${String(local.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function weekTitle(start: number) {
  const first = new Date(start + OFFSET);
  const last = new Date(addDays(start, 6) + OFFSET);
  const dd = (date: Date) => String(date.getUTCDate()).padStart(2, "0");
  const mm = (date: Date) => String(date.getUTCMonth() + 1).padStart(2, "0");
  return first.getUTCMonth() === last.getUTCMonth()
    ? `Tuần ${dd(first)}–${dd(last)}/${mm(last)}/${last.getUTCFullYear()}`
    : `Tuần ${dd(first)}/${mm(first)}–${dd(last)}/${mm(last)}/${last.getUTCFullYear()}`;
}
