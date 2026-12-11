const zone = "Asia/Ho_Chi_Minh";
const DAY = 24 * 60 * 60 * 1000;

export const periodLabels = { week: "tuần này", month: "tháng này", quarter: "quý này" } as const;

export function time(value: string) {
  return new Date(value).toLocaleTimeString("vi-VN", { timeZone: zone, hour: "2-digit", minute: "2-digit" });
}

export function shortDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", { timeZone: zone, day: "2-digit", month: "2-digit", year: "numeric" });
}

export function dayLabel(value: string, now = new Date()) {
  const key = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: zone });
  if (key(new Date(value)) === key(now)) return "Hôm nay";
  if (key(new Date(value)) === key(new Date(now.valueOf() + DAY))) return "Ngày mai";
  return new Date(value).toLocaleDateString("vi-VN", { timeZone: zone, weekday: "short", day: "2-digit", month: "2-digit" });
}

/** Whole days between now and a date: positive in the future, negative in the past. */
export function daysFrom(value: string, now = new Date()) {
  return Math.round((new Date(value).valueOf() - now.valueOf()) / DAY);
}
