const messages: Record<string, string> = {
  "Invalid credentials": "Email hoặc mật khẩu không đúng.",
  "Invalid current password": "Mật khẩu hiện tại không đúng.",
  Unauthorized: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  Forbidden: "Bạn không có quyền thực hiện thao tác này.",
  "Not Found": "Không tìm thấy dữ liệu.",
  "Internal server error": "Máy chủ gặp lỗi. Vui lòng thử lại.",
  "Network Error":
    "Không thể kết nối với máy chủ. Vui lòng kiểm tra kết nối mạng.",
  "Invalid CV or unsupported preview":
    "CV không hợp lệ hoặc không hỗ trợ xem trước.",
  "CV format invalid": "Định dạng CV không hợp lệ.",
};

export function displayError(message: string): string {
  const missingVariable = "Missing template variable: ";
  if (message.startsWith(missingVariable)) {
    return `Mẫu email thiếu dữ liệu cho trường “${message.slice(missingVariable.length)}”.`;
  }
  return Object.hasOwn(messages, message) ? messages[message] : message;
}
