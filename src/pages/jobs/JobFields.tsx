import { TokenInput } from "../../components/TokenInput";
import { useId } from "react";
import { Field, Textarea } from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";

export function initialJobFields(job?: Row) {
  const deadline = job?.deadline ? new Date(job.deadline) : undefined;
  return {
    title: job?.title ?? "",
    department: job?.department ?? "",
    level: job?.level ?? "",
    skills: list(job?.skills).join(","),
    headcount: job?.headcount == null ? "" : String(job.headcount),
    deadline: deadline
      ? new Date(deadline.getTime() - deadline.getTimezoneOffset() * 60_000)
          .toISOString()
          .slice(0, 16)
      : "",
    description: job?.description ?? "",
  };
}

export type JobFieldValues = ReturnType<typeof initialJobFields>;

export function JobFields({
  values,
  initialSkills,
  onChange,
  onSkillsChange,
}: {
  values: JobFieldValues;
  initialSkills: string[];
  onChange: (field: keyof JobFieldValues, value: string) => void;
  onSkillsChange: (value: string) => void;
}) {
  const descriptionId = useId();

  return (
    <>
      <Field
        label="Tên vị trí"
        name="title"
        value={values.title}
        onChange={(value) => onChange("title", value)}
      />
      <Field
        label="Phòng ban"
        name="department"
        value={values.department}
        onChange={(value) => onChange("department", value)}
      />
      <Field
        label="Cấp độ"
        name="level"
        value={values.level}
        onChange={(value) => onChange("level", value)}
      />
      <TokenInput
        label="Kỹ năng"
        name="skills"
        initialValues={initialSkills}
        onValueChange={onSkillsChange}
      />
      <Field
        label="Chỉ tiêu tuyển dụng"
        name="headcount"
        type="number"
        value={values.headcount}
        onChange={(value) => onChange("headcount", value)}
      />
      <Field
        label="Hạn tuyển"
        name="deadline"
        type="datetime-local"
        value={values.deadline}
        onChange={(value) => onChange("deadline", value)}
        required={false}
      />
      <div className="col-span-full grid gap-[0.3rem] text-sm font-[650]">
        <label htmlFor={descriptionId}>JD</label>
        <Textarea
          id={descriptionId}
          rows={4}
          name="description"
          value={values.description}
          onChange={(event) => onChange("description", event.target.value)}
          required
        />
      </div>
    </>
  );
}
