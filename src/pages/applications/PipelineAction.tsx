import type { useApplicationDetail } from "./useApplicationDetail";
import {
  Checkbox,
  Button, Field, Select
} from "../../components/ui";
import { stageLabels } from "./stages";

export function PipelineAction({ pipeline, busy }: {
  pipeline: ReturnType<typeof useApplicationDetail>["pipeline"];
  busy: boolean;
}) {
  const { target, setTarget, options, isProposal, submit } = pipeline;
  if (!options.length) return null;

  return (
    <form
      className="grid gap-4 mt-4"
      onSubmit={submit}
    >
      <Select
        label="Thao tác tuyển dụng"
        value={target}
        onChange={setTarget}
        options={options.map((value) => [
          value,
          value === "OFFER" ? "Gửi đề nghị tuyển dụng" : stageLabels[value],
        ])}
      />
      {target && (
        <Field
          key={target}
          label={
            target === "HIRED"
              ? "Bằng chứng ứng viên chấp nhận đề nghị tuyển dụng"
              : "Lý do"
          }
          name="reason"
          required={isProposal || target === "HIRED"}
        />
      )}
      {target === "REJECTED" && (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox name="potential" /> Đề xuất lưu vào danh sách ứng viên tiềm
          năng
        </label>
      )}
      {isProposal && (
        <p className="m-0 text-sm text-muted">
          Hồ sơ sẽ chuyển trạng thái sau khi trưởng nhóm tuyển dụng duyệt đề
          xuất.
        </p>
      )}
      <Button type="submit" disabled={busy || !target}>
        {isProposal ? "Gửi đề xuất" : "Chuyển bước"}
      </Button>
    </form>
  );
}
