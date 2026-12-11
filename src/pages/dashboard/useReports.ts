import { useSearchParams } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { rangeBounds, type ReportRange } from "./report-range";
import type { ReportData } from "./report-types";

const ranges: ReportRange[] = ["30d", "quarter", "year", "custom"];

export function useReports(now = Date.now()) {
  const user = useCurrentUser();
  const [search, setSearch] = useSearchParams();
  const range = (ranges.includes(search.get("range") as ReportRange) ? search.get("range") : "30d") as ReportRange;
  const jobId = search.get("jobId") ?? "";
  const custom = { from: search.get("from") ?? "", to: search.get("to") ?? "" };
  const bounds = rangeBounds(range, now, custom);
  const invalid = range === "custom" && Boolean(custom.from && custom.to && custom.from > custom.to);
  const query = new URLSearchParams();
  if (jobId) query.set("jobId", jobId);
  if (bounds.from) query.set("from", bounds.from);
  if (bounds.to) query.set("to", bounds.to);
  const report = useData(`/reports/recruitment?${query}`, !invalid);
  const jobs = useData("/jobs?limit=100");

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearch(next, { replace: true });
  }

  return {
    user,
    range,
    jobId,
    custom,
    bounds,
    invalid,
    report: report as typeof report & { data?: ReportData },
    jobOptions: list(jobs.data).map((job): [string, string] => [job.id, job.title]),
    setRange: (value: ReportRange) => update({ range: value === "30d" ? "" : value }),
    setJobId: (value: string) => update({ jobId: value }),
    setCustom: (key: "from" | "to", value: string) => update({ [key]: value }),
  };
}
