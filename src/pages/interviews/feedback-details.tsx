import { displayLabel } from "../../lib/labels";
import type { Row } from "../../services/types";

export function FeedbackDetails({ feedback }: { feedback: Row }) {
  return (
    <details className="min-w-36 text-sm">
      <summary className="cursor-pointer font-semibold text-accent">
        Xem chi tiết
      </summary>
      <dl className="my-2 grid gap-1.5">
        {[
          ["Đề xuất", displayLabel(feedback.recommendation)],
          ["Kỹ thuật", `${feedback.technical}/5`],
          ["Giao tiếp", `${feedback.communication}/5`],
          ["Giải quyết vấn đề", `${feedback.problemSolving}/5`],
          ["Điểm mạnh", feedback.strengths || "Chưa ghi nhận"],
          ["Điểm cần cải thiện", feedback.weaknesses || "Chưa ghi nhận"],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd className="m-0 whitespace-pre-wrap wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
