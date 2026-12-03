import { useQuery } from "@tanstack/react-query";
import { api } from "../services/http";

type GoogleStatus = {
  email?: string;
  status: "CONNECTED" | "DISCONNECTED" | "ERROR";
  scopes?: string[];
  hasGroup: boolean;
  mailSyncEnabled: boolean;
};

export function useGoogleConnection(enabled = true, monitor = false) {
  return useQuery<GoogleStatus>({
    queryKey: ["/google/status"],
    queryFn: () => api("/google/status"),
    enabled,
    refetchInterval: monitor ? 30_000 : false,
  });
}

export function googleConnectionWarning(
  status: GoogleStatus | undefined,
  failed: boolean,
) {
  if (failed) return "Chưa kiểm tra được kết nối Gmail.";
  if (status?.status === "ERROR")
    return "Google đã từ chối quyền truy cập. Hãy kết nối lại để tiếp tục nhận hồ sơ.";
  if (status?.status === "DISCONNECTED")
    return "Kết nối Gmail để nhận hồ sơ ứng tuyển trong Inbox.";
  if (status?.status === "CONNECTED") {
    if (
      !status.scopes?.includes("https://www.googleapis.com/auth/gmail.readonly")
    ) {
      return "Gmail chưa cấp quyền đọc thư. Hãy kết nối lại và cấp quyền.";
    }
    if (!status.hasGroup)
      return "Gmail đã kết nối. Bạn cần được thêm vào một nhóm để nhận hồ sơ.";
    if (!status.mailSyncEnabled)
      return "Gmail đã kết nối. Đồng bộ tự động đang tắt.";
  }
  return "";
}
