import { FormEvent } from "react";
import type { Row } from "../services/types";

export const fmt = (v: string | number | Date | null | undefined) =>
  v
    ? new Date(v).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
    : "—";

export const list = (v: any) => (Array.isArray(v) ? v : []);

export const split = (s = "") =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export const iso = (s: string) => new Date(s).toISOString();

export const statuses = [
  "SCREENING",
  "INTERVIEW",
  "EVALUATION",
  "OFFER",
  "HIRED",
  "REJECTED",
  "WITHDRAWN",
];

export function form(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}

export const opt = (rows: Row[], label = "fullName"): [string, string][] =>
  rows.map((r) => [r.id, r[label] || r.id]);
