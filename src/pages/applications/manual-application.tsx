import { useState } from "react";
import {
  Button,
  Dialog,
  Field,
  Pagination,
  Select,
  Textarea,
} from "../../components/ui";
import { useAction, usePagedData } from "../../hooks/useRequests";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";

type JobOption = {
  code: string;
  title: string;
  groups: { id: string; groupId: string; active: boolean }[];
};

export function ManualApplication({
  groupId,
  onClose,
  onCreated,
}: {
  groupId: string;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const action = useAction();
  const [search, setSearch] = useState("");
  const [jobGroupId, setJobGroupId] = useState("");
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
  const canSubmit = options.some(([id]) => id === jobGroupId);

  function changePage(next: number) {
    setJobGroupId("");
    setPage(next);
  }

  return (
    <Dialog
      open
      onClose={action.busy ? () => {} : onClose}
      title="Tạo hồ sơ thủ công"
    >

      <form
        className="grid gap-4 text-ink"
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSubmit || action.busy) return;
          const body = new FormData(event.currentTarget);
          const cv = body.get("cv");
          if (cv instanceof File && !cv.name) body.delete("cv");
          void action
            .run(() => api<{ id: string }>("/applications", "POST", body))
            .then((created) => {
              if (created) onCreated(created.id);
            });
        }}
      >
        <fieldset
          disabled={action.busy}
          className="m-0 grid min-w-0 gap-3 border-0 p-0"
        >
          <Field label="Họ và tên" name="fullName" maxLength={200} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Email" name="email" type="email" maxLength={254} />
            <Field
              label="Số điện thoại (không bắt buộc)"
              name="phone"
              type="tel"
              maxLength={40}
              required={false}
            />
          </div>
          <Select
            label="Nguồn ứng tuyển"
            name="source"
            options={["ZALO", "FACEBOOK", "MANUAL"].map((value) => [
              value,
              displayLabel(value),
            ])}
          />
          <Field
            label="Tìm vị trí theo tên hoặc mã"
            type="search"
            value={search}
            required={false}
            maxLength={120}
            onChange={(value) => {
              setSearch(value);
              changePage(1);
            }}
          />
          <Select
            label="Vị trí tuyển dụng"
            name="jobGroupId"
            value={jobGroupId}
            onChange={setJobGroupId}
            options={options}
            disabled={!options.length}
          />
          {result.isError && (
            <p role="alert" className="m-0 text-sm">
              Không tải được vị trí tuyển dụng.
            </p>
          )}
          {result.isSuccess && !options.length && (
            <p className="m-0 text-sm text-muted">
              Không tìm thấy vị trí phù hợp.
            </p>
          )}
          {pages > 1 && (
            <Pagination page={page} pages={pages} onChange={changePage} />
          )}
          <Field
            label="CV (PDF hoặc DOCX, tối đa 5 MB)"
            name="cv"
            type="file"
            accept=".pdf,.docx"
            required={false}
          />
          <label className="grid gap-1 text-sm font-semibold">
            Ghi chú trao đổi (không bắt buộc)
            <Textarea name="note" rows={3} maxLength={2000} />
          </label>
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={action.busy}
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button type="submit" disabled={!canSubmit || action.busy}>
            {action.busy ? "Đang tạo…" : "Tạo hồ sơ"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
