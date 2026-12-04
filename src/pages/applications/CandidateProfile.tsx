import { list } from "../../lib/format";
import {
  Button, Field, Panel, DataTable
} from "../../components/ui";
import { DocumentActions } from "./document-actions";
import type { Row } from "../../services/types";
import type { FormEventHandler } from "react";

export function CandidateProfile({ r, edit, busy, saveProfile }: {
  r: Row;
  edit: boolean;
  busy: boolean;
  saveProfile: FormEventHandler<HTMLFormElement>;
}) {
  return (
    <Panel title="CV & hồ sơ">
      {r.sharedPhone && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Một hồ sơ khác có cùng số điện thoại. Hãy kiểm tra thủ công
          trước khi xử lý.
        </p>
      )}
      <p className="my-[0.45rem] mx-0">
        Điện thoại: {r.candidate?.phone || "—"}
      </p>
      <p className="my-[0.45rem] mx-0">
        Kỹ năng: {list(r.skills).join(", ") || "—"} · Cấp độ:{" "}
        {r.level || "—"}
      </p>
      <DataTable
        rows={list(r.documents)}
        columns={[
          ["Tệp", (d) => d.fileName],
          ["Phiên bản", (d) => d.version],
          [
            "Dung lượng",
            (d) => d.size.toLocaleString("vi-VN") + " byte",
          ],
          [
            "Thao tác",
            (d) => (
              <DocumentActions
                id={d.id}
                fileName={d.fileName}
                mimeType={d.mimeType}
              />
            ),
          ],
        ]}
      />
      {edit && (
        <form
          className="grid gap-4 items-end flex-wrap mt-4 [&_label]:flex-[1_1_9rem]"
          onSubmit={saveProfile}
        >
          <Field
            key={r.candidate?.phone ?? ""}
            label="Số điện thoại"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={50}
            required={false}
            defaultValue={r.candidate?.phone ?? ""}
          />
          <Field
            label="Kỹ năng"
            name="skills"
            required={false}
            defaultValue={list(r.skills).join(", ")}
          />
          <Field
            label="Cấp độ"
            name="level"
            required={false}
            defaultValue={r.level ?? ""}
          />
          <Button disabled={busy}>Lưu thông tin</Button>
        </form>
      )}
    </Panel>
  );
}
