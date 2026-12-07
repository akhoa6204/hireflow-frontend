import { InterviewToolbar } from "./InterviewToolbar";
import { InterviewCalendarPanel } from "./InterviewCalendarPanel";
import { RescheduleInterviewDialog } from "./RescheduleInterviewDialog";
import { InterviewDetailActions, InterviewDetails } from "./InterviewDetails";
import { useInterviews } from "./useInterviews";
import { list } from "../../lib/format";
import { Button, Data, Dialog, Head, Pagination } from "../../components/ui";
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
    setPage,
    interviewDetail,
    selectedInterview,
    editInterview,
    saveInterview,
  } = model;

  return (
    <>
      <Head title="Lịch phỏng vấn" sub="Lịch phỏng vấn và đánh giá" />

      <InterviewToolbar model={model} />
      {view === "calendar" ? (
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
              <Pagination page={page} pages={pages} onChange={setPage} />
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
