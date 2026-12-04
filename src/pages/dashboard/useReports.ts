import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";

export function useReports() {
  const navigate = useNavigate();
  const jobs = useData("/jobs?limit=100");
  const [filters, setFilters] = useState("");
  const [filterError, setFilterError] = useState("");
  const q = useData(`/reports/recruitment?${filters}`, Boolean(filters));

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const query = new URLSearchParams();
    const jobId = fields.get("jobId");
    const from = fields.get("from");
    const to = fields.get("to");
    if (!jobId && !from && !to) {
      setFilterError("Chọn công việc hoặc ít nhất một mốc ngày.");
      return;
    }
    if (from && to && String(from) > String(to)) {
      setFilterError("Ngày kết thúc phải từ ngày bắt đầu trở đi.");
      return;
    }
    setFilterError("");
    if (jobId) query.set("jobId", String(jobId));
    if (from)
      query.set(
        "from",
        new Date(`${from}T00:00:00+07:00`).toISOString(),
      );
    if (to)
      query.set(
        "to",
        new Date(
          new Date(`${to}T00:00:00+07:00`).valueOf() + 86_400_000,
        ).toISOString(),
      );
    setFilters(query.toString());
  }

  function resetFilters() {
    setFilters("");
    setFilterError("");
  }

  return {
    filters, q, filterError, applyFilters, resetFilters,
    jobOptions: list(jobs.data).map((job): [string, string] => [job.id, job.title]),
    openJob: (jobId: string) => navigate(`/jobs/${jobId}`),
  };
}
