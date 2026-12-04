import {
  Button, Field
} from "../../components/ui";

import type { useInterviews } from "./useInterviews";

export function InterviewToolbar({ model }: { model: ReturnType<typeof useInterviews> }) {
  const {
    view,
    search,
    submitSearch,
    resetSearch,
    changeView,
  } = model;

  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <form
        role="search"
        className="flex flex-wrap items-end gap-2"
        onSubmit={submitSearch}
      >
        <Field
          label="Tìm lịch phỏng vấn"
          name="search"
          type="search"
          required={false}
          maxLength={120}
          placeholder="Tên ứng viên, vị trí hoặc email"
        />
        <Button type="submit">Tìm</Button>
        {search && (
          <Button
            type="reset"
            variant="secondary"
            onClick={resetSearch}
          >
            Xóa tìm kiếm
          </Button>
        )}
      </form>
      <div className="flex gap-2" role="group" aria-label="Chế độ hiển thị">
        <Button
          aria-pressed={view === "calendar"}
          variant={view === "calendar" ? "primary" : "secondary"}
          onClick={() => changeView("calendar")}
        >
          Lịch tháng
        </Button>
        <Button
          aria-pressed={view === "list"}
          variant={view === "list" ? "primary" : "secondary"}
          onClick={() => changeView("list")}
        >
          Danh sách
        </Button>
      </div>
    </div>
  );
}
