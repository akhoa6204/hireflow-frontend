import { useState, type DragEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Chip, EmptyRow, FilterSelect, stageTones } from "../../components/erp";
import { Data } from "../../components/ui";
import { ConfirmActionDialog } from "../../components/ui/ConfirmActionDialog";
import { useAction, useData } from "../../hooks/useRequests";
import { list } from "../../lib/format";
import { displayLabel } from "../../lib/labels";
import { api } from "../../services/http";
import type { Row } from "../../services/types";
import { pipelineActions, stageLabels } from "./stages";

const columns = ["SCREENING", "INTERVIEW", "EVALUATION", "OFFER", "HIRED"] as const;
const zone = "Asia/Ho_Chi_Minh";

type Move = { row: Row; to: string };

export function PipelineBoard({
  jobs,
  jobId,
  onJob,
  lead,
  loading,
}: {
  loading: boolean;
  jobs: Row[];
  jobId: string;
  onJob: (value: string) => void;
  lead: boolean;
}) {
  const selected = jobs.find((job) => job.id === jobId) ?? jobs[0];
  const board = useData(`/applications?jobId=${selected?.id ?? ""}&limit=100&includeTotal=true`, Boolean(selected));
  const [move, setMove] = useState<Move | null>(null);
  const [note, setNote] = useState("");
  const [over, setOver] = useState("");
  const action = useAction();
  const navigate = useNavigate();

  if (loading) return <p className="m-0 text-sm text-muted">Đang tải vị trí…</p>;
  if (!jobs.length) return <EmptyRow>Chưa có vị trí đang tuyển để xem pipeline.</EmptyRow>;

  function allowed(row: Row, to: string) {
    return Boolean(pipelineActions[row.status]?.includes(to)) && (to !== "HIRED" || lead) && !row.pendingProposal;
  }

  function request(row: Row, to: string) {
    if (!allowed(row, to)) return;
    setNote("");
    setMove({ row, to });
  }

  async function confirm() {
    if (!move) return;
    const { row, to } = move;
    const reason = note.trim() || undefined;
    const done = await action.run(() =>
      to === "OFFER"
        ? api(`/applications/${row.id}/proposals`, "POST", { proposedStatus: "OFFER", reason })
        : api(`/applications/${row.id}/transition`, "POST", { to, reason }),
    );
    setMove(null);
    if (done && to === "INTERVIEW") navigate(`/applications/${row.id}`);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 text-xl font-bold tracking-tight text-ink">{selected.title}</h2>
          <p className="m-0 font-mono text-xs text-muted">{selected.code}</p>
        </div>
        <FilterSelect
          label="Vị trí"
          value={selected.id}
          onChange={(value) => value && onJob(value)}
          options={jobs.map((job) => [job.id, `${job.code} · ${job.title}`])}
        />
      </div>
      <Data q={board}>
        {(value) => {
          const rows: Row[] = list(value?.data);
          const closed = rows.filter((row) => row.status === "REJECTED" || row.status === "WITHDRAWN");
          return (
            <>
              <p className="m-0 text-sm text-muted">
                Kéo thẻ sang cột kế tiếp để chuyển vòng, hoặc dùng ô “Chuyển” trên thẻ. Thả vào Đề nghị sẽ gửi đề xuất cho trưởng nhóm duyệt.
                <strong className="text-ink"> Từ chối {closed.filter((row) => row.status === "REJECTED").length} · Rút hồ sơ {closed.filter((row) => row.status === "WITHDRAWN").length}</strong>
                {typeof value?.meta?.total === "number" && value.meta.total > rows.length && ` · Đang hiện ${rows.length}/${value.meta.total} hồ sơ mới nhất`}
              </p>
              <div className="grid auto-cols-[minmax(13rem,1fr)] grid-flow-col gap-3 overflow-x-auto pb-2">
                {columns.map((stage) => {
                  const cards = rows.filter((row) => row.status === stage);
                  return (
                    <section
                      key={stage}
                      aria-label={stageLabels[stage]}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setOver(stage);
                      }}
                      onDragLeave={() => setOver("")}
                      onDrop={(event: DragEvent) => {
                        event.preventDefault();
                        setOver("");
                        const row = rows.find((item) => item.id === event.dataTransfer.getData("text/plain"));
                        if (row) request(row, stage);
                      }}
                      className={`min-h-48 bg-slate-50 p-2 ${over === stage ? "outline-2 outline-dashed outline-accent" : ""}`}
                    >
                      <header className="mb-2 flex items-center justify-between border-b border-accent px-1 pb-2">
                        <Chip tone={stageTones[stage]}>{stageLabels[stage]}</Chip>
                        <span className="font-mono text-xs font-semibold text-ink">{cards.length}</span>
                      </header>
                      <ul className="m-0 grid list-none gap-2 p-0">
                        {cards.map((row) => (
                          <Card key={row.id} row={row} targets={(pipelineActions[row.status] ?? []).filter((to) => columns.includes(to as never) && allowed(row, to))} onMove={(to) => request(row, to)} />
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          );
        }}
      </Data>
      {move && (
        <ConfirmActionDialog
          open
          title={move.to === "OFFER" ? "Gửi đề xuất Đề nghị?" : `Chuyển sang ${stageLabels[move.to]}?`}
          confirmLabel={move.to === "OFFER" ? "Gửi đề xuất" : "Chuyển vòng"}
          busy={action.busy}
          onClose={() => {
            if (!action.busy) setMove(null);
          }}
          onConfirm={() => void confirm()}
        >
          <p className="mt-0">
            {move.row.candidate?.fullName}: {stageLabels[move.row.status]} → {stageLabels[move.to]}.
            {move.to === "INTERVIEW" && " Sau khi chuyển, trang hồ sơ sẽ mở để đặt lịch phỏng vấn."}
            {move.to === "OFFER" && " Trưởng nhóm sẽ duyệt đề xuất trước khi hồ sơ sang Đề nghị."}
          </p>
          <label className="grid gap-1 text-sm font-semibold text-ink">
            Ghi chú (không bắt buộc)
            <textarea value={note} maxLength={2000} onChange={(event) => setNote(event.target.value)} rows={3} className="border border-line p-2 font-normal" />
          </label>
        </ConfirmActionDialog>
      )}
    </div>
  );
}

function Card({ row, targets, onMove }: { row: Row; targets: string[]; onMove: (to: string) => void }) {
  const status = cardStatus(row);
  return (
    <li
      draggable={targets.length > 0}
      onDragStart={(event) => event.dataTransfer.setData("text/plain", row.id)}
      className={`border bg-white p-3 ${row.pendingProposal ? "border-accent" : "border-line"} ${targets.length ? "cursor-grab" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <Link to={`/applications/${row.id}`} className="min-w-0 font-semibold text-ink no-underline hover:underline">
          {row.candidate?.fullName}
        </Link>
        {row.avgScore !== null && row.avgScore !== undefined && (
          <span className="shrink-0 font-mono text-xs text-ink">★ {row.avgScore.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}</span>
        )}
      </div>
      <p className={`m-0 mt-1 text-xs ${status.tone}`}>{status.text}</p>
      <p className="m-0 mt-1.5 flex justify-between gap-2 font-mono text-[11px] text-muted">
        <span className="truncate">{displayLabel(row.source)} · {row.owner?.fullName}</span>
        <span className="shrink-0">{row.status === "HIRED" ? "—" : `${row.daysInStage} ngày`}</span>
      </p>
      {targets.length > 0 && (
        <label className="mt-2 flex items-center gap-1 text-xs text-muted">
          Chuyển:
          <select value="" onChange={(event) => event.target.value && onMove(event.target.value)} className="min-w-0 flex-1 border border-line bg-white text-xs text-ink">
            <option value="">Chọn vòng…</option>
            {targets.map((to) => (
              <option key={to} value={to}>{stageLabels[to]}</option>
            ))}
          </select>
        </label>
      )}
    </li>
  );
}

function cardStatus(row: Row): { text: string; tone: string } {
  if (row.pendingProposal) return { text: "Đề xuất đang chờ trưởng nhóm duyệt", tone: "font-semibold text-ink" };
  if (row.nextInterview) {
    const when = new Date(row.nextInterview.startAt).toLocaleString("vi-VN", { timeZone: zone, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    return { text: `Phỏng vấn ${when}`, tone: "text-muted" };
  }
  if (row.status === "INTERVIEW") return { text: "Chưa đặt lịch", tone: "text-muted" };
  if (row.status === "EVALUATION") return { text: `${row.feedbackCount ?? 0} đánh giá đã nộp`, tone: "text-muted" };
  if (row.status === "SCREENING" && row.daysInStage > 7) return { text: "Quá hạn sàng lọc", tone: "font-semibold text-red-700" };
  if (row.status === "HIRED") return { text: "Đã nhận việc", tone: "text-muted" };
  return { text: "Chờ sàng lọc", tone: "text-muted" };
}
