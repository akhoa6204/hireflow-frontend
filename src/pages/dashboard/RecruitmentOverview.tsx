import { KpiStrip, Section, TaskList, type Kpi, type Task } from "../../components/erp";
import { FunnelChart } from "./FunnelChart";
import { JobsTable } from "./JobsTable";
import { InterviewSchedule } from "./InterviewSchedule";
import { daysFrom, periodLabels, time } from "./format";
import type { RecruitmentSummary } from "./types";

export function RecruitmentOverview({ data }: { data: RecruitmentSummary }) {
  const recruiter = data.role === "RECRUITER";
  return (
    <>
      <KpiStrip items={recruiter ? recruiterKpis(data) : leadKpis(data)} />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Section title={recruiter ? "Việc của tôi" : "Việc cần làm"} action={{ to: "/applications", label: "Xem tất cả" }}>
          <TaskList tasks={tasks(data)} empty="Không có việc nào đang chờ." />
        </Section>
        <Section title={recruiter ? "Lịch phỏng vấn sắp tới" : "Lịch sắp tới"} action={{ to: "/interviews", label: "Mở lịch" }}>
          <InterviewSchedule rows={data.schedule} detailed={!recruiter} />
        </Section>
      </div>
      <div className={recruiter ? "grid gap-8" : "grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"}>
        {!recruiter && (
          <Section title={`Phễu tuyển dụng · ${periodLabels[data.period]}`}>
            <FunnelChart rows={data.funnel} />
          </Section>
        )}
        <Section title={recruiter ? "Vị trí được giao" : "Vị trí cần chú ý"} action={{ to: "/jobs", label: "Tất cả vị trí" }}>
          <JobsTable rows={data.jobs} />
        </Section>
      </div>
    </>
  );
}

function change(current: number, previous: number): Pick<Kpi, "note" | "tone"> {
  const delta = current - previous;
  if (!delta) return { note: "Bằng kỳ trước", tone: "muted" };
  return { note: `${delta > 0 ? "+" : ""}${delta} so với kỳ trước`, tone: delta > 0 ? "good" : "muted" };
}

function leadKpis({ kpis, period }: RecruitmentSummary): Kpi[] {
  return [
    {
      label: "Vị trí đang mở",
      value: kpis.openJobs,
      note: kpis.jobsNearDeadline ? `${kpis.jobsNearDeadline} vị trí sắp hết hạn` : `Chỉ tiêu ${kpis.hired}/${kpis.quota}`,
      tone: kpis.jobsNearDeadline ? "warn" : "muted",
    },
    { label: `Hồ sơ mới ${periodLabels[period]}`, value: kpis.newApplications, ...change(kpis.newApplications, kpis.previousApplications) },
    { label: `Phỏng vấn ${periodLabels[period]}`, value: kpis.interviewsInPeriod, note: `${kpis.interviewsToday} lịch hôm nay` },
    {
      label: "Đề nghị chờ duyệt",
      value: kpis.pendingProposals,
      note: kpis.pendingProposals ? "Cần trưởng nhóm duyệt" : "Không có đề xuất chờ",
      tone: kpis.pendingProposals ? "warn" : "muted",
    },
    {
      label: "Thời gian tuyển TB",
      value: kpis.avgTimeToHireDays === null ? null : `${kpis.avgTimeToHireDays.toLocaleString("vi-VN")} ngày`,
      note: "Từ lúc nộp đến nhận việc, 90 ngày qua",
    },
  ];
}

function recruiterKpis({ kpis, period }: RecruitmentSummary): Kpi[] {
  return [
    { label: "Vị trí được giao", value: kpis.openJobs, note: `Chỉ tiêu ${kpis.quota} người` },
    { label: "Hồ sơ của tôi", value: kpis.activeApplications, note: `+${kpis.newApplications} ${periodLabels[period]}`, tone: "good" },
    {
      label: `Phỏng vấn ${periodLabels[period]}`,
      value: kpis.interviewsInPeriod,
      note: kpis.unconfirmedInterviews ? `${kpis.unconfirmedInterviews} chờ ứng viên xác nhận` : `${kpis.interviewsToday} lịch hôm nay`,
      tone: kpis.unconfirmedInterviews ? "warn" : "muted",
    },
    { label: "Đề xuất chờ duyệt", value: kpis.pendingProposals, note: "Đang chờ trưởng nhóm" },
  ];
}

function tasks({ role, tasks }: RecruitmentSummary): Task[] {
  const rows: Task[] = [];
  if (tasks.screeningNew)
    rows.push({
      key: "screening",
      tag: "Sàng lọc",
      tone: "gray",
      title: `${tasks.screeningNew} hồ sơ mới cần sàng lọc`,
      meta: "Nộp trong 7 ngày qua",
      action: { to: `/applications?stage=SCREENING${role === "RECRUITER" ? "&mine=true" : ""}`, label: "Mở danh sách" },
    });
  for (const interview of tasks.missingFeedback.items) {
    const late = -daysFrom(interview.endAt);
    rows.push({
      key: `feedback-${interview.id}`,
      tag: "Đánh giá",
      tone: "amber",
      title: "Nộp thẻ đánh giá phỏng vấn",
      meta: `${interview.application.candidate.fullName} · ${interview.application.job.title}`,
      alert: late >= 1 ? `Trễ ${late} ngày` : undefined,
      action: { to: `/applications/${interview.application.id}`, label: "Viết đánh giá" },
    });
  }
  for (const proposal of tasks.pendingProposals.items)
    rows.push({
      key: `proposal-${proposal.id}`,
      tag: "Đề nghị",
      tone: "violet",
      title: role === "RECRUITER" ? "Đề xuất đang chờ duyệt" : "Duyệt đề xuất tuyển dụng",
      meta: `${proposal.application.candidate.fullName} · ${proposal.application.job.code} · ${proposal.proposer.fullName}`,
      action: { to: `/applications/${proposal.application.id}`, label: role === "RECRUITER" ? "Xem" : "Duyệt" },
    });
  for (const interview of tasks.unconfirmedInterviews.items)
    rows.push({
      key: `rsvp-${interview.id}`,
      tag: "Phỏng vấn",
      tone: "blue",
      title: "Ứng viên chưa xác nhận lịch",
      meta: `${interview.application.candidate.fullName} · ${time(interview.startAt)}`,
      alert: `Còn ${Math.max(1, Math.round((Date.parse(interview.startAt) - Date.now()) / 3_600_000))} giờ`,
      action: { to: "/interviews", label: "Xem lịch" },
    });
  if (tasks.pendingIntakes)
    rows.push({
      key: "intakes",
      tag: "Hộp thư",
      tone: "gray",
      title: `${tasks.pendingIntakes} hồ sơ tiếp nhận chưa gán vị trí`,
      meta: "Hộp thư tiếp nhận",
      action: { to: "/inbox", label: "Gán vị trí" },
    });
  return rows;
}
