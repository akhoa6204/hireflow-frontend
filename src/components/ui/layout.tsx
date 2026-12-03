import type { ReactNode } from "react";
import { Typography } from "./typography";

export function Head({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-[0.9rem]">
      <div>
        <Typography as="h1">{title}</Typography>
        {sub && <p className="my-[0.45rem] text-[0.9rem] text-muted">{sub}</p>}
      </div>
      {children}
    </header>
  );
}

export function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface border border-line rounded-panel shadow-panel min-w-0 [padding:clamp(1rem,_2.5vw,_1.5rem)] mb-[1.15rem]">
      <Typography as="h2">{title}</Typography>
      {children}
    </section>
  );
}
