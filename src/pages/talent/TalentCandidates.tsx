import { Link } from "react-router-dom";
import { Chip, EmptyRow } from "../../components/erp";
import { TokenInput } from "../../components/TokenInput";
import { list } from "../../lib/format";
import { Button, Checkbox, Data, Field, Pagination, Select } from "../../components/ui";
import type { Row } from "../../services/types";
import { initials } from "../applications/candidate-format";

import type { useTalent } from "./useTalent";

const DAY = 86_400_000;

export function daysLeft(expiresAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((new Date(expiresAt).valueOf() - now) / DAY));
}

function Expiry({ value }: { value: string }) {
  const days = daysLeft(value);
  return <Chip tone={days <= 7 ? "red" : days <= 21 ? "amber" : "gray"}>Còn {days} ngày</Chip>;
}

function RevokeButton({ row, onRevoke }: { row: Row; onRevoke: (id: string) => void }) {
  return (
    <button
      type="button"
      className="min-h-8 cursor-pointer border border-solid border-line bg-white px-2.5 text-xs font-semibold text-ink hover:border-red-700 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-accent"
      onClick={() => onRevoke(row.id)}
    >
      Gỡ khỏi danh sách
    </button>
  );
}

export function TalentCandidates({ model }: { model: ReturnType<typeof useTalent> }) {
  const { q, filterJobOptions, applyFilters, page, pages, total: pagedTotal, setPage, setPendingRevokeId } = model;

  return (
    <div className="grid gap-4">
      <form
        aria-label="Lọc ứng viên tiềm năng"
        className="grid items-end gap-3 border-y border-line py-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_0.8fr_auto_auto]"
        onSubmit={applyFilters}
      >
        <Select label="Khớp với vị trí đang mở" name="jobId" required={false} options={filterJobOptions} />
        <TokenInput label="Kỹ năng" name="skills" initialValues={[]} maxLength={200} />
        <Field label="Cấp độ" name="level" maxLength={80} required={false} />
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <Checkbox name="expiringSoon" value="true" /> Sắp hết hạn (7 ngày)
        </label>
        <Button>Lọc</Button>
      </form>
      <Data q={q}>
        {(v) => {
          const rows: Row[] = list(v.data);
          const total = v.meta?.total;
          if (!rows.length) return <EmptyRow>Chưa có ứng viên tiềm năng nào khớp bộ lọc.</EmptyRow>;
          return (
            <>
              {typeof total === "number" && (
                <p className="m-0 text-sm text-muted">{total.toLocaleString("vi-VN")} ứng viên trong thời hạn lưu</p>
              )}
              <ul className="m-0 grid list-none gap-0 p-0 md:hidden">
                {rows.map((row) => (
                  <li key={row.id} className="grid gap-1.5 border-b border-line py-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/applications/${row.application?.id}`} className="truncate font-semibold text-ink no-underline">
                        {row.application?.candidate?.fullName}
                      </Link>
                      <Expiry value={row.expiresAt} />
                    </div>
                    <p className="m-0 truncate text-xs text-muted">
                      {row.application?.job?.title}
                      {row.application?.level ? ` · ${row.application.level}` : ""}
                    </p>
                    {list(row.application?.skills).length > 0 && (
                      <p className="m-0 text-xs text-muted">{list(row.application?.skills).join(", ")}</p>
                    )}
                    <div>
                      <RevokeButton row={row} onRevoke={setPendingRevokeId} />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[52rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-accent text-left font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                      {["Ứng viên", "Vị trí trước đây", "Cấp độ", "Kỹ năng", "Thời hạn lưu", ""].map((label, index) => (
                        <th key={index} scope="col" className="whitespace-nowrap px-3 py-2.5 font-normal">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className="border-b border-line hover:bg-canvas">
                        <td className="px-3 py-2.5">
                          <div className="flex min-w-48 items-center gap-3">
                            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center bg-slate-100 font-mono text-[11px] font-bold text-ink">
                              {initials(row.application?.candidate?.fullName)}
                            </span>
                            <span className="min-w-0">
                              <Link to={`/applications/${row.application?.id}`} className="block truncate font-semibold text-ink no-underline hover:underline">
                                {row.application?.candidate?.fullName}
                              </Link>
                              <span className="block truncate text-xs text-muted">{row.application?.candidate?.normalizedEmail}</span>
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">{row.application?.job?.title}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">{row.application?.level || "—"}</td>
                        <td className="px-3 py-2.5">
                          <span className="flex max-w-72 flex-wrap gap-1">
                            {list(row.application?.skills).slice(0, 4).map((skill: string) => (
                              <Chip key={skill}>{skill}</Chip>
                            ))}
                            {list(row.application?.skills).length > 4 && (
                              <span className="text-xs text-muted">+{list(row.application?.skills).length - 4}</span>
                            )}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5"><Expiry value={row.expiresAt} /></td>
                        <td className="px-3 py-2.5 text-right"><RevokeButton row={row} onRevoke={setPendingRevokeId} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          );
        }}
      </Data>
      {pages > 1 && <Pagination page={page} pages={pages} total={pagedTotal} onChange={setPage} />}
    </div>
  );
}
