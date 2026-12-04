import { Field,Select } from "../../components/ui";
import { displayLabel } from "../../lib/labels";

const ratingFields = [
  ["technical", "Kỹ thuật"],
  ["communication", "Giao tiếp"],
  ["problemSolving", "Giải quyết vấn đề"],
] as const;
const ratingOptions = [1, 2, 3, 4, 5].map((score): [string, string] => [
  String(score),
  `${score}/5`,
]);

export function InterviewFeedbackFields() {
  return (
    <>
      {ratingFields.map(([name, label]) => (
        <Select key={name} label={label} name={name} options={ratingOptions} />
      ))}
      <Field label="Điểm mạnh" name="strengths" required={false} />
      <Field label="Điểm yếu" name="weaknesses" required={false} />
      <Select
        label="Đề xuất"
        name="recommendation"
        options={["STRONG_HIRE", "HIRE", "CONSIDER", "NO_HIRE"].map(
          (value) => [value, displayLabel(value)],
        )}
      />
    </>
  );
}
