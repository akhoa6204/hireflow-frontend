import type { Role } from "../../services/types";

export const navigationGroups = [
  { label: "Tổng quan", paths: ["/dashboard"] },
  { label: "Tổ chức", paths: ["/users", "/groups"] },
  {
    label: "Tuyển dụng",
    paths: ["/jobs", "/applications", "/interviews", "/talent-pool"],
  },
  { label: "Tiếp nhận", paths: ["/inbox", "/forms"] },
  { label: "Phân tích", paths: ["/reports"] },
  { label: "Hệ thống", paths: ["/team", "/system-config", "/profile"] },
];

export const bottomNavigation: Record<Role, [string, string][]> = {
  ADMIN: [
    ["/dashboard", "Tổng quan"],
    ["/users", "Tài khoản"],
    ["/groups", "Nhóm"],
    ["/system-config", "Cấu hình"],
  ],
  HR_LEAD: [
    ["/dashboard", "Tổng quan"],
    ["/applications", "Ứng viên"],
    ["/interviews", "Lịch"],
    ["/inbox", "Hộp thư"],
  ],
  RECRUITER: [
    ["/dashboard", "Tổng quan"],
    ["/applications", "Ứng viên"],
    ["/interviews", "Lịch"],
    ["/inbox", "Hộp thư"],
  ],
};
