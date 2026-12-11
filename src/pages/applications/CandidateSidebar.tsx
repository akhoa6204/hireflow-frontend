import type { ReactNode } from "react";
import { TokenInput } from "../../components/TokenInput";
import { Section } from "../../components/erp";
import { Field, Select } from "../../components/ui";
import { list } from "../../lib/format";
import type { Row } from "../../services/types";
import { DocumentActions } from "./document-actions";
import type { useApplicationDetail } from "./useApplicationDetail";

type Model = ReturnType<typeof useApplicationDetail>;

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="m-0">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 border-b border-line py-2 text-sm">
          <dt className="text-muted">{label}</dt>
          <dd className="m-0 font-semibold text-ink wrap-anywhere">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function backupLabel(backup: Row | undefined) {
  if (backup?.status === "completed") return "Đã lưu Drive";
  if (backup?.status === "failed") return backup.reason ? `Sao lưu lỗi · ${backup.reason}` : "Sao lưu lỗi";
  if (backup?.status === "pending") return "Chờ sao lưu";
  return "Ngoài phạm vi sao lưu";
}

export function CandidateSidebar({
  r,
  edit,
  busy,
  model,
  transferOptions,
  children,
}: {
  r: Row;
  edit: boolean;
  busy: boolean;
  model: Model;
  transferOptions: [string, string][];
  children?: ReactNode;
}) {
  return (
    <div className="grid content-start gap-6">
      <Section title="Liên hệ">
        {r.sharedPhone && (
          <p className="m-0 mt-2 bg-amber-50 p-2 text-xs text-amber-900">
            Một hồ sơ khác có cùng số điện thoại. Hãy kiểm tra trước khi xử lý.
          </p>
        )}
        <Facts rows={[["Email", r.candidate?.normalizedEmail], ["Điện thoại", r.candidate?.phone]]} />
      </Section>

      <Section title="Năng lực">
        {edit ? (
          <fieldset disabled={busy} className="m-0 mt-3 grid min-w-0 gap-3 border-0 p-0">
            <Field label="Số điện thoại" name="phone" type="tel" autoComplete="tel" maxLength={50} required={false} value={model.profile.phone} onChange={(value) => model.updateProfile("phone", value)} />
            <Field label="Cấp độ" name="level" required={false} maxLength={100} value={model.profile.level} onChange={(value) => model.updateProfile("level", value)} />
            <TokenInput key={r.id} label="Kỹ năng" name="skills" initialValues={list(r.skills)} onValueChange={(value) => model.updateProfile("skills", value)} />
          </fieldset>
        ) : (
          <>
            <Facts rows={[["Cấp độ", r.level]]} />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {list(r.skills).map((skill: string) => (
                <span key={skill} className="border border-line px-2 py-0.5 text-xs font-semibold text-ink">{skill}</span>
              ))}
            </div>
          </>
        )}
      </Section>

      <Section title="Tài liệu">
        {list(r.documents).length ? (
          <ul className="m-0 mt-2 grid list-none gap-2 p-0">
            {list(r.documents).map((document: Row) => (
              <li key={document.id} className="border border-line p-3">
                <p className="m-0 truncate text-sm font-semibold text-ink" title={document.fileName}>{document.fileName}</p>
                <p className="m-0 text-xs text-muted">
                  Bản {document.version} · {Math.max(1, Math.round(document.size / 1024)).toLocaleString("vi-VN")} KB · {backupLabel(document.driveBackup)}
                </p>
                <div className="mt-2">
                  <DocumentActions id={document.id} fileName={document.fileName} mimeType={document.mimeType} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 py-3 text-sm text-muted">Chưa có tài liệu.</p>
        )}
      </Section>

      <Section title="Người phụ trách">
        <Facts rows={[["Phụ trách", r.owner?.fullName]]} />
        {transferOptions.length > 0 && (
          <div className="mt-3">
            <Select label="Chuyển cho thành viên khác" value={model.ownerDraft} onChange={model.setOwnerDraft} options={transferOptions} required={false} disabled={busy} />
          </div>
        )}
      </Section>
      {children}
    </div>
  );
}
