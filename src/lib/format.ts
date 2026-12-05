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

export function splitEmails(value = "") {
  const emails = [
    ...new Set(
      value
        .split(/[,;\s]+/)
        .map((part) => part.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const invalid = emails.find(
    (address) => !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(address),
  );
  if (invalid)
    throw new Error(`Email người phỏng vấn không hợp lệ: ${invalid}`);
  if (!emails.length)
    throw new Error("Nhập ít nhất một email người phỏng vấn.");
  return emails;
}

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
