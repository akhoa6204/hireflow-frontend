import type { Tone } from "../../components/erp";

export const tabs = [
  ["google", "Tích hợp Google"],
  ["cloudinary", "Cloudinary"],
  ["smtp", "SMTP"],
  ["company", "Thông tin công ty"],
  ["system", "Cài đặt hệ thống"],
] as const;
export type Group = (typeof tabs)[number][0];
export type Provider = "google" | "cloudinary" | "smtp";
export type Value = string | number | boolean;
export type Entry = {
  key: string;
  value: Value | null;
  description: string;
  isSensitive: boolean;
  dataType: "string" | "number" | "boolean";
  source: "database" | "environment" | "default";
  configured: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
};
export type Status = Record<Provider, { enabled: boolean; configured: boolean }> & {
  cloudinary: {
    folderMode?: "dynamic" | "fixed" | null;
    storageEnvironment?: "development" | "production";
  };
};

export type Probe = { ok: boolean; message: string };

export function readiness(state?: { enabled: boolean; configured: boolean }): [Tone, string] {
  if (!state) return ["gray", "Đang kiểm tra"];
  if (!state.enabled) return ["gray", "Đã tắt"];
  return state.configured ? ["green", "Sẵn sàng"] : ["amber", "Thiếu cấu hình"];
}
