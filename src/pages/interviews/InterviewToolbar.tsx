import { Eyebrow, FilterSelect, SearchBox, Segmented } from "../../components/erp";
import { list } from "../../lib/format";
import { roleLabels } from "../../lib/labels";
import type { Row } from "../../services/types";
import type { useInterviews } from "./useInterviews";
import { weekTitle } from "./week";

const navButton =
  "min-h-10 border border-solid border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent";

export function InterviewToolbar({ model }: { model: ReturnType<typeof useInterviews> }) {
  const { u, view, changeView } = model;
  const monthTitle = `Tháng ${model.monthNumber}/${model.year}`;
  const title = view === "week" ? weekTitle(model.week) : view === "calendar" ? monthTitle : "Tất cả lịch phỏng vấn";
  const step = (offset: number) => (view === "week" ? model.moveWeek(offset) : offset === 0 ? model.goToCurrentMonth() : model.moveMonth(offset));
  const people: [string, string][] =
    u.role === "RECRUITER"
      ? [[u.id, "Của tôi"]]
      : list(model.people.data)
          .filter((person: Row) => person.role !== "ADMIN" && person.status === "ACTIVE")
          .map((person: Row) => [person.id, person.fullName]);

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>Lịch phỏng vấn · {roleLabels[u.role]}</Eyebrow>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {view !== "list" && (
            <>
              <button type="button" className={navButton} onClick={() => step(-1)}>← {view === "week" ? "Tuần trước" : "Tháng trước"}</button>
              <button type="button" className={navButton} onClick={() => step(0)}>Hôm nay</button>
              <button type="button" className={navButton} onClick={() => step(1)}>{view === "week" ? "Tuần sau" : "Tháng sau"} →</button>
            </>
          )}
          <Segmented
            label="Chế độ hiển thị"
            value={view}
            onChange={changeView}
            options={[["week", "Tuần"], ["calendar", "Tháng"], ["list", "Danh sách"]]}
          />
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox label="Tên ứng viên, vị trí hoặc email" value={model.search} onChange={(value) => model.setSearch(value)} />
        <FilterSelect
          label="Người phỏng vấn"
          emptyLabel={u.role === "RECRUITER" ? "Tất cả của tôi" : "Cả nhóm"}
          value={model.interviewerId}
          onChange={model.setInterviewerId}
          options={people}
        />
        <FilterSelect
          label="Vị trí"
          value={model.jobId}
          onChange={model.setJobId}
          options={list(model.jobs.data).map((job: Row) => [job.id, `${job.code} · ${job.title}`])}
        />
      </div>
    </div>
  );
}
