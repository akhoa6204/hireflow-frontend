import { useId } from "react";
import { Field, Textarea } from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";

export function JobFields({ job }: { job?: Row }) {
  const editing = Boolean(job);
  const descriptionId = useId();

  return (
    <>
      <Field label="Tên vị trí" name="title" defaultValue={job?.title} />
      <Field label="Phòng ban" name="department" defaultValue={job?.department} />
      <Field label="Cấp độ" name="level" defaultValue={job?.level} />
      <Field
        label={editing ? "Kỹ năng" : "Kỹ năng (phân cách dấu phẩy)"}
        name="skills"
        required={!editing}
        defaultValue={job ? list(job.skills).join(", ") : undefined}
      />
      <Field
        label="Chỉ tiêu tuyển dụng"
        name="headcount"
        type="number"
        defaultValue={job?.headcount}
      />
      <Field
        label={editing ? "Hạn tuyển mới (bỏ trống để giữ nguyên)" : "Hạn tuyển"}
        name="deadline"
        type="datetime-local"
        required={false}
      />
      <div className="grid gap-[0.3rem] text-sm font-[650]">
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
