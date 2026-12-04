import { displayLabel } from "../../lib/labels";
import { Link } from "react-router-dom";
import { stageLabels } from "../applications/stages";
import { useData } from "../../hooks/useRequests";
import { fmt, list, statuses } from "../../lib/format";
import {
  Progress,
  Data, Panel, DataTable
} from "../../components/ui";
import type { Row } from "../../services/types";

import type { useDashboard } from "./useDashboard";

const accountStatuses = [
  ["ACTIVE", "Đang hoạt động"],
  ["INVITED", "Chờ kích hoạt"],
  ["SUSPENDED", "Tạm khóa"],
  ["DEACTIVATED", "Đã vô hiệu hóa"],
] as const;

function Metrics({ values }: { values: [string, number][] }) {
  return (
    <dl className="my-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {values.map(([label, value]) => (
        <div
          key={label}
          className="min-w-0 rounded-panel border border-line bg-surface border-t-2 border-t-accent/40 p-4 shadow-panel sm:px-5"
        >
          <dt className="text-sm font-semibold text-muted">{label}</dt>
          <dd className="mt-2 ml-0 text-3xl font-bold tracking-tight tabular-nums text-ink">
            {value.toLocaleString("vi-VN")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function AccountDashboard({ accounts }: {
  accounts: ReturnType<typeof useData>;
}) {
  return (
    <Data q={accounts}>
      {(data) => {
        const statuses: Row[] = list(data.statuses);
        const roles: Row[] = list(data.roles);
        return (
          <Metrics
            values={[
              [
                "Tổng tài khoản",
                statuses.reduce((total, row) => total + row._count._all, 0),
              ],
              ...accountStatuses.map(([status, label]): [string, number] => [
                label,
                statuses.find((row) => row.status === status)?._count._all ?? 0,
              ]),
              ["Nhóm tuyển dụng", data.groups],
              [
                "Trưởng nhóm tuyển dụng",
                roles.find((row) => row.role === "HR_LEAD")?._count._all ?? 0,
              ],
              [
                "Chuyên viên tuyển dụng",
                roles.find((row) => row.role === "RECRUITER")?._count._all ?? 0,
              ],
            ]}
          />
        );
      }}
    </Data>
  );
}

export function RecruitmentDashboard({ model }: {
  model: ReturnType<typeof useDashboard>;
}) {
  const { user, recruiter, recruitment, interviews, assigned } = model;

  return (
    <>
      <Data q={recruitment}>
        {(data) => {
          const groups: Row[] = list(data.groups).filter(
            (group) => group.job.status === "OPEN",
          );
          const pipeline: Row[] = recruiter
            ? list(data.owners).filter((row) => row.ownerId === user.id)
            : list(data.pipeline);
          const quota = groups.reduce((sum, row) => sum + row.quota, 0);
          const hired = groups.reduce(
            (sum, row) => sum + row._count.applications,
            0,
          );
          return (
            <>
              <Metrics
                values={
                  recruiter
                    ? [
                      ...(typeof assigned.data?.meta?.total === "number"
                        ? [
                          [
                            "Việc đang mở được giao",
                            assigned.data.meta.total,
                          ] as [string, number],
                        ]
                        : []),
                      [
                        "Hồ sơ phụ trách",
                        pipeline.reduce(
                          (sum, row) => sum + row._count._all,
                          0,
                        ),
                      ],
                      [
                        "Đang phỏng vấn",
                        pipeline.find((row) => row.status === "INTERVIEW")
                          ?._count._all ?? 0,
                      ],
                      [
                        "Đã tuyển",
                        pipeline.find((row) => row.status === "HIRED")?._count
                          ._all ?? 0,
                      ],
                    ]
                    : [
                      ["Việc đang mở", groups.length],
                      ["Chỉ tiêu được giao", quota],
                      ["Đã tuyển", hired],
                      ["Chỉ tiêu còn lại", Math.max(0, quota - hired)],
                    ]
                }
              />
              <div
                className={
                  recruiter ? "" : "grid gap-4 xl:grid-cols-[1.15fr_1fr]"
                }
              >
                <Panel
                  title={
                    recruiter
                      ? "Tiến độ hồ sơ cá nhân"
                      : "Tiến độ hồ sơ của nhóm"
                  }
                >
                  <Pipeline rows={pipeline} mine={recruiter} />
                </Panel>
                {!recruiter && (
                  <Panel title="Tiến độ việc đang mở">
                    <DataTable
                      rows={groups}
                      columns={[
                        ["Công việc", (row) => row.job.title],
                        [
                          "Đã tuyển",
                          (row) => `${row._count.applications}/${row.quota}`,
                        ],
                        [
                          "Tiến độ",
                          (row) => (
                            <Progress
                              label={`Tiến độ ${row.job.title}`}
                              value={
                                row.quota
                                  ? Math.min(
                                    100,
                                    (row._count.applications / row.quota) *
                                    100,
                                  )
                                  : 0
                              }
                            />
                          ),
                        ],
                      ]}
                    />
                  </Panel>
                )}
              </div>
            </>
          );
        }}
      </Data>
      <Panel title="Phỏng vấn sắp tới">
        <Data q={interviews}>
          {(data) => {
            const upcoming: Row[] = list(data).filter(
              (row) =>
                row.status === "SCHEDULED" &&
                Date.parse(row.startAt) >= Date.now() &&
                (!recruiter || row.organizerId === user.id),
            );
            upcoming.sort(
              (left, right) =>
                Date.parse(left.startAt) - Date.parse(right.startAt),
            );
            return (
              <DataTable
                rows={upcoming.slice(0, 5)}
                columns={[
                  ["Bắt đầu", (row) => fmt(row.startAt)],
                  ["Kết thúc", (row) => fmt(row.endAt)],
                  ["Hình thức", (row) => displayLabel(row.mode)],
                ]}
              />
            );
          }}
        </Data>
      </Panel>
    </>
  );
}

function Pipeline({ rows, mine }: { rows: Row[]; mine: boolean }) {
  const total = rows.reduce((sum, row) => sum + row._count._all, 0);
  return (
    <>
      <p className="mb-4 mt-0 text-sm text-muted">
        {total.toLocaleString("vi-VN")} hồ sơ · Chọn giai đoạn để xem danh sách
      </p>
      <div className="grid gap-1">
        {statuses.map((stage) => {
          const count =
            rows.find((row) => row.status === stage)?._count._all ?? 0;
          return (
            <Link
              key={stage}
              to={`/applications?stage=${stage}${mine ? "&mine=true" : ""}`}
              className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] items-center gap-2 rounded-lg px-2 py-2.5 text-sm text-ink no-underline hover:bg-canvas focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="font-medium">{stageLabels[stage]}</span>
              <span
                aria-hidden="true"
                className="h-2 overflow-hidden rounded-full bg-accent-soft"
              >
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${total ? (count / total) * 100 : 0}%` }}
                />
              </span>
              <strong className="text-right tabular-nums">{count}</strong>
            </Link>
          );
        })}
      </div>
    </>
  );
}
