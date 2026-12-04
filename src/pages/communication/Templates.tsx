import { useTemplates } from "./useTemplates";
import { api } from "../../services/http";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { Textarea, Input, Button, Data, Panel, Select, DataTable } from "../../components/ui";

export function Templates() {
  const { u, q, a, edit, setEdit, copy, setCopy, saveTemplate } = useTemplates();
  return (
    <>

      <Panel
        title={
          edit
            ? "Chỉnh sửa mẫu email"
            : copy
              ? "Sao chép mẫu email cá nhân"
              : "Tạo mẫu email"
        }
      >
        <form
          key={edit?.id ?? (copy ? `copy-${copy.id}` : "new")}
          onSubmit={saveTemplate}
          className="grid gap-4"
        >
          {!edit && (
            <Select
              label="Phạm vi"
              name="scope"
              defaultValue={copy ? "PERSONAL" : undefined}
              options={
                !copy && u.role === "HR_LEAD"
                  ? [
                    ["PERSONAL", "Cá nhân"],
                    ["GROUP", "Nhóm"],
                  ]
                  : [["PERSONAL", "Cá nhân"]]
              }
            />
          )}
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Tên
            <Input
              name="name"
              defaultValue={
                edit?.name ??
                (copy ? `${copy.name.slice(0, 89)} (bản sao)` : undefined)
              }
              required
            />
          </label>
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Tiêu đề email
            <Input
              name="subject"
              defaultValue={edit?.subject ?? copy?.subject}
              required
            />
          </label>
          <label className="flex flex-col gap-[0.3rem] text-[0.875rem] font-[650] [&:has(input[type=checkbox])]:flex-row [&:has(input[type=checkbox])]:items-center">
            Nội dung
            <Textarea
              rows={4}
              name="body"
              defaultValue={edit?.body ?? copy?.body}
              required
            />
          </label>
          <p className="my-[0.45rem] mx-0 text-muted text-[0.9rem]">
            Biến:{" "}
            {
              "{{candidateName}}, {{jobTitle}}, {{companyName}}, {{recruiterName}}, {{interviewTime}}, {{interviewLocation}}"
            }
          </p>
          <div className="flex items-center gap-[0.6rem] flex-wrap m-[0.65rem_0_1rem]">
            <Button disabled={a.busy}>Lưu</Button>
            {(edit || copy) && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEdit(null);
                  setCopy(null);
                }}
              >
                Hủy
              </Button>
            )}
          </div>
        </form>
      </Panel>
      <Data q={q}>
        {(v) => (
          <DataTable
            rows={list(v)}
            columns={[
              ["Tên", (r) => r.name],
              ["Phạm vi", (r) => displayLabel(r.scope)],
              ["Tiêu đề email", (r) => r.subject],
              [
                "Thao tác",
                (r) => {
                  const canEdit =
                    (r.scope === "PERSONAL" && r.creatorId === u.id) ||
                    (r.scope === "GROUP" && u.role === "HR_LEAD");
                  return (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setEdit(null);
                          setCopy(r);
                        }}
                      >
                        Sao chép
                      </Button>
                      {canEdit && (
                        <>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                              setCopy(null);
                              setEdit(r);
                            }}
                          >
                            Chỉnh sửa
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            onClick={() => {
                              if (confirm("Xóa mẫu email?"))
                                void a.run(() =>
                                  api(`/templates/${r.id}`, "DELETE"),
                                );
                            }}
                          >
                            Xóa
                          </Button>
                        </>
                      )}
                    </div>
                  );
                },
              ],
            ]}
          />
        )}
      </Data>
    </>
  );
}
