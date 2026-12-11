import { InterviewToolbar } from "./InterviewToolbar";
import { InterviewCalendarPanel } from "./InterviewCalendarPanel";
import { RescheduleInterviewDialog } from "./RescheduleInterviewDialog";
import { InterviewDetailActions, InterviewDetails } from "./InterviewDetails";
import { useInterviews } from "./useInterviews";
import { list } from "../../lib/format";
import { Button, Data, Dialog, Pagination } from "../../components/ui";
import { WeekView } from "./WeekView";
export function Interviews() {
  const model = useInterviews();
  const {
    u,
    a,
    view,
    selected,
    setSelected,
    reschedule,
    setReschedule,
    attendeesOnly,
    result,
    page,
    pages,
    total,
    setPage,
    interviewDetail,
    selectedInterview,
    editInterview,
    saveInterview,
  } = model;

  return (
    <>
      <InterviewToolbar model={model} />
      <div className="mt-5" />
      {view === "week" ? (
        <Data q={model.weekly}>
          {(data) => (
            <WeekView
              rows={list(data)}
              start={model.week}
              focus={model.focus}
              onFocus={model.setFocus}
              user={u}
              action={a}
              onEdit={editInterview}
            />
          )}
        </Data>
      ) : view === "calendar" ? (
        <InterviewCalendarPanel model={model} />
      ) : (
        <Data q={result}>
          {(data) => (
            <>
              {list(data.data).length ? (
                list(data.data).map((interview) => (
                  <InterviewDetails
                    key={interview.id}
                    interview={interview}
                    user={u}
                    action={a}
                    onEdit={editInterview}
                  />
                ))
              ) : (
                <p className="text-sm text-muted">
                  Không tìm thấy lịch phỏng vấn.
                </p>
              )}
              <Pagination page={page} pages={pages} total={total} onChange={setPage} />
            </>
          )}
        </Data>
      )}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected("")}
        title="Chi tiết lịch phỏng vấn"
        className="w-[min(100%-2rem,52rem)]!"
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSelected("")}
            >
              Đóng
            </Button>
            {interviewDetail.data && selectedInterview && (
              <InterviewDetailActions
                interview={selectedInterview}
                user={u}
                action={a}
                onEdit={editInterview}
              />
            )}
          </>
        }
      >
        {selected && (
          <Data q={interviewDetail}>
            {() =>
              selectedInterview ? (
                <InterviewDetails
                  actionsInFooter
                  interview={selectedInterview}
                  user={u}
                  action={a}
                  onEdit={editInterview}
                />
              ) : (
                <p className="text-sm text-muted">
                  Không tìm thấy lịch phỏng vấn.
                </p>
              )
            }
          </Data>
        )}
      </Dialog>

      <RescheduleInterviewDialog
        reschedule={reschedule}
        attendeesOnly={attendeesOnly}
        a={a}
        saveInterview={saveInterview}
        onClose={() => setReschedule(null)}
      />
    </>
  );
}
