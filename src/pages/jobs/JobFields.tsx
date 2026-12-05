import { TokenInput } from "../../components/TokenInput";
import { useId } from "react";
import { Field, Textarea } from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";

export function JobFields({ job, onSkillsChange }: { job?: Row; onSkillsChange?: (value: string) => void }) {
  const descriptionId = useId();
  const deadline = job?.deadline ? new Date(job.deadline) : undefined;
  const localDeadline = deadline
    ? new Date(deadline.getTime() - deadline.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16)
    : "";

  return (
    <>
      <Field label="Tên vị trí" name="title" defaultValue={job?.title} />
      <Field
        label="Phòng ban"
        name="department"
        defaultValue={job?.department}
      />
      <Field label="Cấp độ" name="level" defaultValue={job?.level} />
      <TokenInput label="Kỹ năng" name="skills" initialValues={list(job?.skills)} onValueChange={onSkillsChange} />
      <Field
        label="Chỉ tiêu tuyển dụng"
        name="headcount"
        type="number"
        defaultValue={job?.headcount}
      />
      <Field
        label="Hạn tuyển"
        name="deadline"
        type="datetime-local"
        defaultValue={localDeadline}
        required={false}
      />
      <div className="col-span-full grid gap-[0.3rem] text-sm font-[650]">
        <label htmlFor={descriptionId}>JD</label>
        <Textarea
          id={descriptionId}
          rows={4}
          name="description"
          defaultValue={job?.description}
          required
        />
      </div>
    </>
  );
}
