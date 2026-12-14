import { Eyebrow, FilterSelect, Segmented } from "../../components/erp";
import { Data } from "../../components/ui";
import { roleLabels } from "../../lib/labels";
import { exportReport, ReportResults } from "./ReportResults";
import type { ReportRange } from "./report-range";
import { useReports } from "./useReports";

const dateInput =
  "min-h-9 border border-solid border-line bg-white px-2 font-[inherit] text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent";

export function Reports() {
  const model = useReports();
  const { user, range, bounds, report } = model;
  const mine = user.role === "RECRUITER";

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Báo cáo · {mine ? "Hồ sơ tôi phụ trách" : `Cả nhóm · ${roleLabels[user.role]}`}</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Báo cáo tuyển dụng</h1>
          {bounds.label && <p className="m-0 mt-1 text-sm text-muted">Hồ sơ tạo trong {bounds.label} (giờ Việt Nam)</p>}
        </div>
        <button
          type="button"
          disabled={!report.data}
          onClick={() => report.data && exportReport(report.data, bounds.label)}
          className="min-h-10 cursor-pointer border border-solid border-accent bg-white px-4 text-sm font-semibold text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Xuất CSV
        </button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented<ReportRange>
          label="Khoảng thời gian"
          value={range}
          onChange={model.setRange}
          options={[["30d", "30 ngày"], ["quarter", "Quý này"], ["year", "Năm nay"], ["custom", "Tùy chọn"]]}
        />
        {range === "custom" && (
          <>
            <label className="inline-flex items-center gap-1.5 text-sm text-muted">
              Từ
              <input type="date" className={dateInput} value={model.custom.from} onChange={(event) => model.setCustom("from", event.target.value)} />
            </label>
            <label className="inline-flex items-center gap-1.5 text-sm text-muted">
              Đến
              <input type="date" className={dateInput} value={model.custom.to} onChange={(event) => model.setCustom("to", event.target.value)} />
            </label>
          </>
        )}
        <FilterSelect label="Vị trí" value={model.jobId} onChange={model.setJobId} options={model.jobOptions} />
      </div>
      {model.invalid && (
        <p role="alert" className="m-0 text-sm text-red-700">Ngày kết thúc phải từ ngày bắt đầu trở đi.</p>
      )}

      {!model.invalid && <Data q={report}>{(data) => <ReportResults data={data} mine={mine} />}</Data>}
    </div>
  );
}
