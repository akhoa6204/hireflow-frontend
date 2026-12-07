import type { ReactNode } from "react";
import type { Row } from "../../services/types";
import { stageLabels } from "./stages";

const recruitmentStages = [
  "SCREENING",
  "INTERVIEW",
  "EVALUATION",
  "OFFER",
  "HIRED",
];

export function CandidateHeader({
  application,
  available,
  target,
  onSelect,
  actions,
}: {
  application: Row;
  available: string[];
  target: string;
  onSelect: (stage: string) => void;
  actions: ReactNode;
}) {
  const closed =
    application.status === "REJECTED" || application.status === "WITHDRAWN";
  const stages = [
    ...recruitmentStages,
    ...["REJECTED", "WITHDRAWN"].filter(
      (stage) => stage === application.status || available.includes(stage),
    ),
  ];

  return (
    <CandidatePageHeader
      title={application.candidate?.fullName}
      description={
        <span className="break-all">
          {application.job?.title} · {application.candidate?.normalizedEmail}
        </span>
      }
      actions={actions}
    >
      <ol
        aria-label="Giai đoạn tuyển dụng"
        className="m-0 flex list-none flex-wrap gap-1 rounded-lg border border-line bg-surface p-1"
      >
        {stages.map((stage) => {
          const current = stage === application.status;
          return (
            <li key={stage} aria-current={current ? "step" : undefined}>
              {available.includes(stage) ? (
                <button
                  type="button"
                  aria-pressed={stage === target}
                  className={`cursor-pointer rounded-md border-0 px-3 py-2 text-sm text-ink hover:bg-accent-soft ${stage === target ? "bg-accent-soft" : "bg-transparent"}`}
                  onClick={() => onSelect(stage)}
                >
                  {stageLabels[stage]}
                </button>
              ) : (
                <span
                  className={`block rounded-md px-3 py-2 text-sm ${current ? (closed ? "bg-slate-700 text-white" : "bg-accent text-white") : "text-muted"}`}
                >
                  {stageLabels[stage]}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </CandidatePageHeader>
  );
}

export function CandidatePageHeader({
  title,
  description,
  actions,
  children,
}: {
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="m-0 break-words text-3xl font-bold tracking-tight">
          {title}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
          {description}
          {actions}
        </div>
      </div>
      {children}
    </header>
  );
}
