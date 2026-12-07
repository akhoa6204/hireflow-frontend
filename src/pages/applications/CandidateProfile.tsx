import type { ReactNode } from "react";
import { TokenInput } from "../../components/TokenInput";
import { list } from "../../lib/format";
import { Field, Panel, DataTable } from "../../components/ui";
import { DocumentActions } from "./document-actions";
import type { Row } from "../../services/types";
import type { useApplicationDetail } from "./useApplicationDetail";

export function CandidateProfile({
  r,
  edit,
  busy,
  profile,
  onChange,
  children,
}: {
  r: Row;
  children?: ReactNode;
  edit: boolean;
  busy: boolean;
  profile: ReturnType<typeof useApplicationDetail>["profile"];
  onChange: ReturnType<typeof useApplicationDetail>["updateProfile"];
}) {
  return (
    <Panel title="CV & hồ sơ">
      {r.sharedPhone && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Một hồ sơ khác có cùng số điện thoại. Hãy kiểm tra thủ công trước khi
          xử lý.
        </p>
      )}
      <p className="my-[0.45rem] mx-0">
        Điện thoại: {r.candidate?.phone || "—"}
      </p>
      <p className="my-[0.45rem] mx-0">
        Kỹ năng: {list(r.skills).join(", ") || "—"} · Cấp độ: {r.level || "—"}
      </p>
      <DataTable
        rows={list(r.documents)}
        columns={[
          ["Tệp", (d) => d.fileName],
          ["Sao lưu Drive", (d) => {
            const backup = d.driveBackup;
            if (backup?.status === "completed")
              return <span title={new Date(backup.completedAt).toLocaleString("vi-VN")}>Đã sao lưu</span>;
            if (backup?.status === "failed")
              return <span>{backup.reason ? `Cần xử lý · ${backup.reason}` : "Cần xử lý"}</span>;
            return backup?.status === "pending" ? "Chờ sao lưu" : "Ngoài phạm vi sao lưu";
          }],
          ["Phiên bản", (d) => d.version],
          ["Dung lượng", (d) => d.size.toLocaleString("vi-VN") + " byte"],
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
        <fieldset
          disabled={busy}
          className="m-0 mt-4 grid min-w-0 items-start gap-4 border-0 p-0 md:grid-cols-3"
        >
          <Field
            label="Số điện thoại"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={50}
            required={false}
            value={profile.phone}
            onChange={(value) => onChange("phone", value)}
          />
          <TokenInput
            key={r.id}
            label="Kỹ năng"
            name="skills"
            initialValues={list(r.skills)}
            onValueChange={(value) => onChange("skills", value)}
          />
          <Field
            label="Cấp độ"
            name="level"
            required={false}
            value={profile.level}
            maxLength={100}
            onChange={(value) => onChange("level", value)}
          />
        </fieldset>
      )}
      {children}
    </Panel>
  );
}
