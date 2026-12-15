import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** A titled block with a heavy ink rule under the heading, as in the ERP mockups. */
export function Section({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: { to: string; label: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 ${className}`}>
      <header className="flex items-baseline justify-between gap-3 border-b border-accent pb-2">
        <h2 className="m-0 text-lg font-bold tracking-tight text-ink">{title}</h2>
        {action && (
          <Link to={action.to} className="shrink-0 text-xs text-ink underline underline-offset-2 hover:text-accent">
            {action.label}
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="m-0 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{children}</p>;
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return <p className="m-0 border-b border-line py-4 text-sm text-muted">{children}</p>;
}
