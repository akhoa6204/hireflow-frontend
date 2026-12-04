import {
  Button, Field, Panel,
  Select
} from "../../components/ui";

import type { FormEventHandler } from "react";

export function ReportFilters({ jobOptions, applyFilters, resetFilters, filterError }: {
  jobOptions: [string, string][];
  applyFilters: FormEventHandler<HTMLFormElement>;
  resetFilters: () => void;
  filterError: string;
}) {
  return (
    <Panel title="Bộ lọc báo cáo">
      <form
        className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={applyFilters}
      >
        <Select
          label="Công việc"
          name="jobId"
          required={false}
          options={jobOptions}
        />
        <Field label="Từ ngày" name="from" type="date" required={false} />
        <Field label="Đến ngày" name="to" type="date" required={false} />
        <div className="flex flex-wrap gap-2">
          <Button>Áp dụng bộ lọc</Button>
          <Button
            type="reset"
            variant="secondary"
            onClick={resetFilters}
          >
            Xóa bộ lọc
          </Button>
        </div>
      </form>
      {filterError && (
        <p role="alert" className="text-sm text-red-700">
          {filterError}
        </p>
      )}
      <p className="text-sm text-muted">
        Ngày lọc theo thời điểm tạo hồ sơ, giờ Việt Nam. Chỉ tiêu hiển thị
        theo trạng thái hiện tại.
      </p>
    </Panel>
  );
}
