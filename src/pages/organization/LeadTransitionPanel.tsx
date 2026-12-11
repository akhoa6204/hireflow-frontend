import { Section } from "../../components/erp";
import { useState } from "react";
import { Button, Data, Select } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useAction, useData } from "../../hooks/useRequests";
import { api } from "../../services/http";
import type { Row } from "../../services/types";

type Transition = {
  sourceId: string;
  temporaryId: string;
  applicationIds: string[];
  jobIds: string[];
  sharedJobIds: string[];
  interviewIds?: string[];
};

export function LeadTransitionPanel({
  groupId, isAdmin, members, available = [], disabled = false,
}: {
  groupId: string;
  isAdmin: boolean;
  members: Row[];
  available?: Row[];
  disabled?: boolean;
}) {
  const base = `/groups/${encodeURIComponent(groupId)}`;
  const query = useData(`${base}/lead-transition`);
  const action = useAction();
  const [selected, setSelected] = useState("");
  const [confirming, setConfirming] = useState(false);
  const transition: Transition | null = query.data?.transition ?? null;
  const [includeSharedJobs, setIncludeSharedJobs] = useState(false);
  const [keepOutgoing, setKeepOutgoing] = useState(true);
  const [transferWork, setTransferWork] = useState(false);
  const outgoing = members.find((member) => transition
    ? member.id === transition.sourceId
    : member.role === "HR_LEAD" && member.status === "ACTIVE");
  const retain = Boolean(outgoing) && keepOutgoing;
  const appointing = isAdmin;
  if (isAdmin && !transition && !members.some((member) =>
    member.role === "HR_LEAD" && member.status === "ACTIVE")) return null;

  const people = (appointing ? [...members, ...available] : members).filter((member) =>
    member.status === "ACTIVE" && member.id !== outgoing?.id &&
    (member.role === "RECRUITER" || (appointing && member.role === "HR_LEAD")),
  );
  const temporary = members.find((member) => member.id === transition?.temporaryId);
  const candidate = people.find((member) => member.id === selected);
  const jobs = (query.data?.jobs ?? []) as Array<{ id: string; title: string; shared: boolean }>;
  const transferable = jobs.filter((job) => !job.shared);
  const shared = jobs.filter((job) => job.shared);
  const title = "Thay trưởng nhóm";

  return (
    <Section title={title}>
      <div className="pt-4">
      <Data q={query}>
        {() => (
          <div className="grid gap-3">
            {transition && (
              <>
                <p className="m-0 text-sm">
                  Chờ Admin bổ nhiệm. Người tiếp nhận tạm: <strong>{temporary?.fullName ?? "Đã rời nhóm"}</strong>.
                  Đã ghi nhận {transition.applicationIds.length} hồ sơ và {transition.interviewIds?.length ?? 0} lịch phỏng vấn.
                </p>
                <p className="m-0 text-sm text-muted">
                  {transferable.length} vị trí chưa đóng sẽ được chuyển khi bổ nhiệm.
                  {shared.length > 0 && ` ${shared.length} vị trí liên quan đến nhóm khác cần xử lý riêng.`}
                </p>
                {isAdmin && jobs.length > 0 && (
                  <details className="text-sm">
                    <summary className="cursor-pointer">Xem vị trí trong đợt bàn giao</summary>
                    <ul className="my-2 space-y-1 pl-5">
                      {transferable.map((job) => <li key={job.id}>{job.title}</li>)}
                      {shared.map((job) => <li key={job.id}>{job.title} · Liên quan đến nhóm khác</li>)}
                    </ul>
                  </details>
                )}
              </>
            )}
            {!transition && !isAdmin && (
              <p className="m-0 text-sm text-muted">
                Người tiếp nhận tạm được giao các hồ sơ đang xử lý của bạn và vẫn giữ vai trò chuyên viên.
              </p>
            )}
            {(isAdmin || !transition) && (
              <>
                <Select
                  className="max-w-md"
                  label={appointing ? "Trưởng nhóm mới" : "Người tiếp nhận tạm"}
                  options={people.map((member) => [member.id, member.fullName])}
                  value={selected}
                  onChange={setSelected}
                  disabled={disabled || action.busy || people.length === 0}
                />
                {people.length === 0 && <p className="m-0 text-sm text-muted">Chưa có tài khoản đang hoạt động phù hợp.</p>}
                {appointing && outgoing && (
                  <>
                    <Select className="max-w-md" label="Sau khi thay trưởng nhóm"
                      value={retain ? "keep" : "remove"}
                      options={[["keep", "Giữ người cũ làm chuyên viên"], ["remove", "Gỡ người cũ khỏi nhóm"]]}
                      onChange={(value) => setKeepOutgoing(value === "keep")} disabled={action.busy} />
                    {retain && <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={transferWork} disabled={action.busy}
                        onChange={(event) => setTransferWork(event.target.checked)} />
                      Chuyển cả hồ sơ đang xử lý và lịch phỏng vấn chưa hoàn tất
                    </label>}
                  </>
                )}
                {appointing && shared.length > 0 && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={includeSharedJobs} disabled={action.busy}
                      onChange={(event) => setIncludeSharedJobs(event.target.checked)} />
                    Chuyển cả quyền phụ trách {shared.length} vị trí đang có nhiều nhóm
                  </label>
                )}
                <div>
                  <Button type="button" disabled={disabled || action.busy || !candidate} onClick={() => setConfirming(true)}>
                    {appointing ? "Bổ nhiệm" : "Gửi đề cử"}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Data>
      <ConfirmActionDialog
        open={confirming}
        title={title}
        confirmLabel={appointing ? "Xác nhận bổ nhiệm" : "Xác nhận bàn giao"}
        busy={action.busy}
        autoFocusCancel
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          if (!candidate || action.busy || disabled) return;
          const result = await action.run(() => api(
            `${base}/${appointing ? "lead-appointment" : "lead-transition"}`,
            "POST",
            appointing ? { successorId: candidate.id, includeSharedJobs: shared.length > 0 && includeSharedJobs, keepOutgoing: retain, transferWork, expectedSourceId: outgoing?.id ?? transition?.sourceId } : { temporaryId: candidate.id },
          ));
          if (result) {
            setSelected("");
            setConfirming(false);
          }
        }}
      >
        {appointing
          ? <><strong>{candidate?.fullName}</strong> sẽ trở thành trưởng nhóm. {retain ? "Người cũ sẽ ở lại nhóm với vai trò chuyên viên." : "Người cũ sẽ được gỡ khỏi nhóm sau khi bàn giao."} Các vị trí chưa đóng đủ điều kiện sẽ chuyển cho trưởng nhóm mới.</>
          : <><strong>{candidate?.fullName}</strong> sẽ nhận tạm hồ sơ và lịch phỏng vấn đang xử lý của trưởng nhóm hiện tại. Admin sẽ xác nhận người giữ vai trò trưởng nhóm.</>}
      </ConfirmActionDialog>
      </div>
    </Section>
  );
}
