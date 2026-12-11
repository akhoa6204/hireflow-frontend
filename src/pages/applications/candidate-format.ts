const zone = "Asia/Ho_Chi_Minh";
const DAY = 24 * 60 * 60 * 1000;

export function dateTime(value: string) {
  return new Date(value).toLocaleString("vi-VN", { timeZone: zone, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function date(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", { timeZone: zone, day: "2-digit", month: "2-digit", year: "numeric" });
}

export function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts.at(-1)![0] : "")).toUpperCase();
}

export const funnel = ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER", "HIRED"] as const;

type History = { to: string; createdAt: string };

/** Days spent in each pipeline stage, from the status history (oldest first) and the submission date. */
export function stageDays(createdAt: string, status: string, histories: History[], now = Date.now()) {
  const entries: { stage: string; at: number }[] = [{ stage: "SCREENING", at: Date.parse(createdAt) }];
  for (const history of histories) {
    if (history.to !== entries.at(-1)?.stage) entries.push({ stage: history.to, at: Date.parse(history.createdAt) });
  }
  const days: Record<string, number> = {};
  entries.forEach((entry, index) => {
    const end = entries[index + 1]?.at ?? (entry.stage === status ? now : entry.at);
    days[entry.stage] = (days[entry.stage] ?? 0) + Math.max(0, Math.floor((end - entry.at) / DAY));
  });
  return days;
}

type Feedback = { technical: number; communication: number; problemSolving: number; recommendation: string };

/** Averages per criterion and recommendation counts across all submitted interview feedback. */
export function scorecard(interviews: { attendees?: { feedback?: Feedback | null }[] }[]) {
  const all = interviews.flatMap((interview) => interview.attendees ?? []).map((person) => person.feedback).filter(Boolean) as Feedback[];
  const average = (pick: (item: Feedback) => number) =>
    all.length ? Math.round((all.reduce((sum, item) => sum + pick(item), 0) / all.length) * 10) / 10 : 0;
  const criteria = [
    ["Chuyên môn", average((item) => item.technical)],
    ["Giao tiếp", average((item) => item.communication)],
    ["Giải quyết vấn đề", average((item) => item.problemSolving)],
  ] as const;
  const recommendations: Record<string, number> = {};
  for (const item of all) recommendations[item.recommendation] = (recommendations[item.recommendation] ?? 0) + 1;
  const overall = all.length ? Math.round((criteria.reduce((sum, [, value]) => sum + value, 0) / criteria.length) * 10) / 10 : null;
  return { count: all.length, overall, criteria, recommendations };
}
