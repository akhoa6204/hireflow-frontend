import { FeedbackDetails } from "../interviews/feedback-details";
import { fmt, list } from "../../lib/format";
import {
  Panel
} from "../../components/ui";
import type { Row } from "../../services/types";

export function CandidateInterviewFeedback({ interviews }: {
  interviews: Row[];
}) {
  return (
    <Panel title="Đánh giá phỏng vấn">
      {interviews.some(
        (interview) => list(interview.attendees).length > 0,
      ) ? (
        <div className="grid gap-4">
          {interviews
            .filter(
              (interview) => list(interview.attendees).length > 0,
            )
            .map((interview) => (
              <section
                key={interview.id}
                className="rounded-lg border border-line p-4"
              >
                <h3 className="m-0 mb-3 text-sm font-semibold">
                  {fmt(interview.startAt)}
                </h3>
                <ul className="m-0 grid list-none gap-3 p-0">
                  {list(interview.attendees).map((person) => (
                    <li key={person.id} className="wrap-break-word">
                      <p className="m-0 mb-1 text-sm text-muted">
                        {person.email}
                      </p>
                      <FeedbackDetails feedback={person.feedback} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      ) : (
        <p className="text-sm text-muted">
          Chưa có đánh giá phỏng vấn.
        </p>
      )}
    </Panel>
  );
}
