import type { ReactNode } from "react";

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
