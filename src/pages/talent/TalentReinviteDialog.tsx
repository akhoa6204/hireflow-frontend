import {
  Button, Dialog, Select,
  Textarea
} from "../../components/ui";

import type { useTalent } from "./useTalent";

export function TalentReinviteDialog({ model }: { model: ReturnType<typeof useTalent> }) {
  const {
    a,
    reinvite,
    setReinvite,
    jobOptions,
    submitReinvite,
  } = model;

  return (
    <Dialog
      open={Boolean(reinvite)}
      onClose={() => setReinvite(null)}
      title="Ghi nhận đồng ý tái ứng tuyển"
    >

      <form
        className="grid gap-3"
        onSubmit={submitReinvite}
      >
        <Select
          label="Công việc mới"
          name="jobGroupId"
          options={jobOptions}
        />
        <label className="grid gap-1 text-sm font-semibold">
          Bằng chứng đồng ý
          <Textarea name="consentEvidence" maxLength={2000} required />
        </label>
        <Button disabled={a.busy || !jobOptions.length}>
          Tạo hồ sơ sau khi có đồng ý
        </Button>
      </form>
    </Dialog>
  );
}
