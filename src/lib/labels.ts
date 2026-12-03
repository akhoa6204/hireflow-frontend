import type { Role } from "../services/types";
import { stageLabels } from "../pages/applications/stages";

export const roleLabels: Record<Role, string> = {
  ADMIN: "Quản trị viên",
  HR_LEAD: "Trưởng nhóm tuyển dụng",
  RECRUITER: "Chuyên viên tuyển dụng",
};

const labels: Record<string, string> = {
  ...stageLabels,
  ACTIVE: "Đang hoạt động",
  INVITED: "Chờ kích hoạt",
  SUSPENDED: "Tạm khóa",
  DEACTIVATED: "Đã vô hiệu hóa",
  DRAFT: "Bản nháp",
  OPEN: "Đang tuyển",
  ON_HOLD: "Tạm dừng",
  CLOSED: "Đã đóng",
  ARCHIVED: "Đã lưu trữ",
  CONNECTED: "Đã kết nối",
  DISCONNECTED: "Đã ngắt kết nối",
  ERROR: "Có lỗi",
  PENDING: "Đang chờ",
  SCHEDULED: "Đã lên lịch",
  COMPLETED: "Đã hoàn tất",
  CANCELLED: "Đã hủy",
  APPROVED: "Đã duyệt",
  PENDING_REVIEW: "Chờ duyệt",
  PROCESSING: "Đang tiếp nhận",
  RETRY: "Chờ thử lại",
  EXCEPTION: "Cần xử lý",
  IMPORTED: "Đã tiếp nhận",
  DUPLICATE: "Trùng hồ sơ",
  IGNORED: "Đã bỏ qua",
  GMAIL: "Gmail",
  GOOGLE_FORMS: "Google Forms",
  ZALO: "Zalo",
  FACEBOOK: "Facebook",
  MANUAL: "Nguồn khác",
  TALENT_REINVITE: "Mời tái ứng tuyển",
  ONLINE: "Trực tuyến",
  OFFLINE: "Tại văn phòng",
  ACCEPTED: "Đã xác nhận",
  DECLINED: "Đã từ chối",
  TENTATIVE: "Chưa chắc chắn",
  NEEDS_ACTION: "Chưa phản hồi",
  STRONG_HIRE: "Rất nên tuyển",
  HIRE: "Nên tuyển",
  CONSIDER: "Cần cân nhắc",
  NO_HIRE: "Không nên tuyển",
  PERSONAL: "Cá nhân",
  GROUP: "Nhóm",
  APPLICATION: "Thư ứng tuyển",
  CANDIDATE_REPLY: "Phản hồi của ứng viên",
  HR_OUTBOUND: "Thư đã gửi",
  UNCLASSIFIED: "Chưa phân loại",
  OTHER: "Khác",
};

export function displayLabel(value: string | null | undefined): string {
  return value ? (Object.hasOwn(labels, value) ? labels[value] : value) : "—";
}
