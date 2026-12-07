import type { Role } from "../services/types";

export const menu: [string, string, string, RoleList][] = [
  ["/dashboard", "Tổng quan", "◫", ["ADMIN", "HR_LEAD", "RECRUITER"]],
  ["/users", "Tài khoản", "♙", ["ADMIN"]],
  ["/groups", "Nhóm tuyển dụng", "♧", ["ADMIN"]],
  ["/team", "Nhóm của tôi", "♧", ["HR_LEAD", "RECRUITER"]],
  ["/jobs", "Vị trí tuyển dụng", "▣", ["ADMIN", "HR_LEAD", "RECRUITER"]],
  ["/applications", "Ứng viên", "♙", ["ADMIN", "HR_LEAD", "RECRUITER"]],
  ["/forms", "Biểu mẫu ứng tuyển", "▤", ["ADMIN", "HR_LEAD", "RECRUITER"]],
  ["/inbox", "Hộp thư", "✉", ["HR_LEAD", "RECRUITER"]],
  ["/interviews", "Lịch phỏng vấn", "▦", ["ADMIN", "HR_LEAD", "RECRUITER"]],
  ["/talent-pool", "Ứng viên tiềm năng", "◇", ["HR_LEAD", "RECRUITER"]],
  ["/reports", "Báo cáo", "▥", ["HR_LEAD", "RECRUITER"]],
  ["/system-config", "Cấu hình hệ thống", "⚙", ["ADMIN"]],
  ["/profile", "Hồ sơ cá nhân", "⚙", ["ADMIN", "HR_LEAD", "RECRUITER"]],
];

type RoleList = Role[];
