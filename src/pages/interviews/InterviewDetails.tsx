import type { useAction } from "../../hooks/useRequests";
import { displayLabel } from "../../lib/labels";
import { FeedbackDetails } from "./feedback-details";
import { fmt, list } from "../../lib/format";
import { Button, Panel, DataTable } from "../../components/ui";
import { Link } from "react-router-dom";
import { api } from "../../services/http";
import type { Row, User } from "../../services/types";
import { attendeeRoles, interviewStyle } from "./interview-display";

type InterviewDetailsProps = {
  interview: Row;
  user: User;
  action: ReturnType<typeof useAction>;
  onEdit: (interview: Row, attendeesOnly: boolean) => void;
};

export function InterviewDetails({
  interview: i,
  ...props
}: InterviewDetailsProps & {
  actionsInFooter?: boolean;
}) {
  const app = i.application;
  return (
    <Panel
      key={i.id}
      title={`Ứng viên: ${app?.candidate?.fullName ?? "Chưa có tên"}`}
    >
      <p className="text-sm text-muted">
        {[app?.job?.title, app?.jobGroup?.group?.name, app?.candidate?.normalizedEmail]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${interviewStyle(i.status).color}`}
        >
          {interviewStyle(i.status).label}
        </span>
        {(props.user.role !== "RECRUITER" || app?.ownerId === props.user.id) && <Link
          to={`/applications/${i.applicationId}`}
          className="text-accent-hover underline-offset-[0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
        >
          Xem hồ sơ ứng viên
        </Link>}
      </div>
      <p className="my-[0.45rem] mx-0 text-sm text-muted">
        Người phụ trách: {i.coordinator?.fullName ?? i.organizer?.fullName ?? "—"}
      </p>
      <p className="my-[0.45rem] mx-0">
        {fmt(i.startAt)} – {fmt(i.endAt)} ·{" "}
        {i.mode === "ONLINE" ? "Trực tuyến" : "Tại văn phòng"}
      </p>
      <p className="my-[0.45rem] mx-0">
        {i.location || ""}
        {i.meetLink && (
          <a
            href={i.meetLink}
            target="_blank"
            rel="noreferrer"
            className="text-accent-hover underline-offset-[0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
          >
            Google Meet
          </a>
        )}
      </p>
      <DataTable
        rows={list(i.attendees)}
        columns={[
          ["Email", (r) => r.email],
          ["Vai trò", (r) => attendeeRoles[r.type] ?? r.type],
          ["Phản hồi lời mời", (r) => displayLabel(r.response)],
          [
            "Đánh giá",
            (r) =>
              r.feedback ? (
                <FeedbackDetails feedback={r.feedback} />
              ) : (
                "Chưa có"
              ),
          ],
        ]}
      />
      {!props.actionsInFooter && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <InterviewDetailActions interview={i} {...props} />
        </div>
      )}
    </Panel>
  );
}

export function InterviewDetailActions({
  interview: i,
  user: u,
  action: a,
  onEdit,
}: InterviewDetailsProps) {
  const edit = u.role !== "ADMIN" && (u.role === "HR_LEAD" || i.application?.ownerId === u.id || i.coordinatorId === u.id);
  const organizer = u.role !== "ADMIN" && i.organizerId === u.id && (u.role === "HR_LEAD" || i.application?.ownerId === u.id);
  return (
    <>
      {i.status === "SCHEDULED" && organizer && i.eventId && (
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={a.busy}
            onClick={() => onEdit(i, false)}
          >
            Đổi lịch
          </Button>
          {new Date(i.startAt) > new Date() && (
            <Button
              type="button"
              variant="secondary"
              disabled={a.busy}
              onClick={() => onEdit(i, true)}
            >
              Sửa người phỏng vấn
            </Button>
          )}
        </>
      )}
      {edit && (
        <>
          {i.status === "SCHEDULED" && (
            <>
              <Button
                disabled={a.busy || new Date(i.startAt) > new Date()}
                onClick={() =>
                  void a.run(() => api(`/interviews/${i.id}/complete`, "POST"))
                }
              >
                Hoàn tất
              </Button>
              {organizer && (
                <Button
                  variant="danger"
                  onClick={() => {
                    if (confirm("Hủy lịch trên Google Calendar?"))
                      void a.run(() =>
                        api(`/interviews/${i.id}/cancel`, "POST"),
                      );
                  }}
                >
                  Hủy lịch
                </Button>
              )}
            </>
          )}
          {i.status === "COMPLETED" &&
            list(i.attendees)
              .filter((x) => x.type === "INTERVIEWER" && !x.feedback)
              .map((x) => (
                <Button
                  key={x.id}
                  disabled={a.busy}
                  onClick={() =>
                    void a.run(async () => {
                      const v = await api(
                        `/interviews/${i.id}/feedback-links`,
                        "POST",
                        { attendeeIds: [x.id] },
                      );
                      if (list(v).some((x) => x.status !== "SENT"))
                        throw new Error("Trạng thái gửi chưa xác định");
                    })
                  }
                >
                  Gửi feedback: {x.email}
                </Button>
              ))}
        </>
      )}
    </>
  );
}
