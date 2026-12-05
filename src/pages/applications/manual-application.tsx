import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { TokenInput } from "../../components/TokenInput";
import { SearchableOptionPicker } from "../../components/SearchableOptionPicker";
import { Button, Panel, Field, Select } from "../../components/ui";
import { useAction, usePagedData } from "../../hooks/useRequests";
import { displayLabel } from "../../lib/labels";
import { CandidatePageHeader } from "./CandidateHeader";
import { api } from "../../services/http";

type JobOption = {
  code: string;
  title: string;
  groups: { id: string; groupId: string; active: boolean }[];
};

export function ManualApplication() {
  const { groupId } = useCurrentUser();
  const navigate = useNavigate();
  const { state } = useLocation();
  const listUrl = state?.applicationListSearch
    ? `/applications?${state.applicationListSearch}`
    : "/applications";
  const [dirty, setDirty] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const action = useAction();
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<[string, string] | null>(null);
  const { result, page, pages, setPage } = usePagedData("/jobs", {
    status: "OPEN",
    assigned: "true",
    search,
  });
  const options: [string, string][] = (
    (result.data?.data ?? []) as JobOption[]
  ).flatMap((job) =>
    job.groups
      .filter((group) => group.active && group.groupId === groupId)
      .map<
        [string, string]
      >((group) => [group.id, `${job.code} · ${job.title}`]),
  );
  const canSubmit = Boolean(selectedJob);

  return (
    <>
      <CandidatePageHeader
        title="Hồ sơ ứng viên mới"
        description={<span>Nhập thông tin ứng viên và nguồn tiếp nhận.</span>}
        actions={
          <div className="flex gap-2">
            <Button
              type="submit"
              form="new-application"
              title="Lưu hồ sơ"
              aria-label="Lưu hồ sơ"
              disabled={!canSubmit || action.busy}
            >
              <WorkspaceIcon name="save" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              title="Thoát"
              aria-label="Thoát"
              disabled={action.busy}
              onClick={() =>
                dirty || selectedJob ? setConfirmExit(true) : navigate(listUrl)
              }
            >
              <WorkspaceIcon name="logout" />
            </Button>
          </div>
        }
      />
      <form
        id="new-application"
        onChange={() => setDirty(true)}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSubmit || action.busy) return;
          const body = new FormData(event.currentTarget);
          const cv = body.get("cv");
          if (cv instanceof File && !cv.name) body.delete("cv");
          void action
            .run(() => api<{ id: string }>("/applications", "POST", body))
            .then((created) => {
              if (created)
                navigate(`/applications/${created.id}`, {
                  replace: true,
                  state,
                });
            });
        }}
      >
        <fieldset disabled={action.busy} className="m-0 min-w-0 border-0 p-0">
          <Panel title="Thông tin ứng viên">
            <div className="grid gap-3">
              <Field label="Họ và tên" name="fullName" maxLength={200} />
              <div className="grid items-end gap-3 sm:grid-cols-2">
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  maxLength={254}
                />
                <Field
                  label="Số điện thoại (tùy chọn)"
                  name="phone"
                  type="tel"
                  maxLength={40}
                  required={false}
                />
              </div>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <TokenInput label="Kỹ năng" name="skills" initialValues={[]} />
                <Field
                  label="Cấp độ"
                  name="level"
                  maxLength={100}
                  required={false}
                />
              </div>
              <SearchableOptionPicker
                label="Vị trí tuyển dụng"
                name="jobGroupId"
                options={options}
                selected={selectedJob}
                onSelect={setSelectedJob}
                onSearch={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                page={page}
                pages={pages}
                onPageChange={setPage}
                error={result.isError}
                disabled={action.busy}
              />
            </div>
          </Panel>
          <Panel title="Nguồn tiếp nhận">
            <div className="grid items-end gap-3 sm:grid-cols-2">
              <Select
                label="Nguồn ứng tuyển"
                name="source"
                options={["ZALO", "FACEBOOK", "MANUAL"].map((value) => [
                  value,
                  displayLabel(value),
                ])}
              />
              <Field
                label="CV"
                hint="Chọn tệp PDF hoặc DOCX, tối đa 5 MB."
                name="cv"
                type="file"
                accept=".pdf,.docx"
                required={false}
              />
            </div>
          </Panel>
        </fieldset>
      </form>
      <ConfirmActionDialog
        open={confirmExit}
        title="Bỏ hồ sơ chưa lưu?"
        confirmLabel="Bỏ thay đổi và thoát"
        danger
        autoFocusCancel
        onClose={() => setConfirmExit(false)}
        onConfirm={() => navigate(listUrl)}
      >
        Thông tin vừa nhập sẽ bị mất khi bạn quay về danh sách ứng viên.
      </ConfirmActionDialog>
    </>
  );
}
