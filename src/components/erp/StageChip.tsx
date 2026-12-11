import type { ReactNode } from "react";

export const toneClasses = {
  gray: "bg-slate-100 text-slate-700",
  blue: "bg-sky-50 text-sky-800",
  amber: "bg-amber-50 text-amber-800",
  violet: "bg-violet-50 text-violet-800",
  green: "bg-emerald-50 text-emerald-800",
  red: "bg-red-50 text-red-800",
} as const;

export type Tone = keyof typeof toneClasses;

export const stageTones: Record<string, Tone> = {
  SCREENING: "gray",
  INTERVIEW: "blue",
  EVALUATION: "amber",
  OFFER: "violet",
  HIRED: "green",
  REJECTED: "red",
  WITHDRAWN: "gray",
};

export function Chip({ tone = "gray", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 text-xs font-semibold ${toneClasses[tone]}`}>
      {children}
    </span>
  );
}
