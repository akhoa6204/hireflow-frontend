import { Head } from "../../components/ui";
import { ReportFilters } from "./ReportFilters";
import { ReportResults } from "./ReportResults";
import { useReports } from "./useReports";

export function Reports() {
  const { filters, q, openJob, filterError, jobOptions, applyFilters, resetFilters } = useReports();
  return (
    <>
      <Head title="Báo cáo" sub="Thống kê theo nhóm và người phụ trách" />
      <ReportFilters
        filterError={filterError}
        jobOptions={jobOptions}
        applyFilters={applyFilters}
        resetFilters={resetFilters}
      />
      {filters ? (
        <ReportResults filters={filters} q={q} openJob={openJob} />
      ) : (
        <p className="text-sm text-muted">Chọn và áp dụng bộ lọc để xem kết quả.</p>
      )}
    </>
  );
}
