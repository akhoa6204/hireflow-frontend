export function localDatetime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

export const calendarZone = "Asia/Ho_Chi_Minh";
export const dayFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: calendarZone,
  dateStyle: "short",
});
export const timeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: calendarZone,
  hour: "2-digit",
  minute: "2-digit",
});
export const attendeeRoles: Record<string, string> = {
  CANDIDATE: "Ứng viên",
  ORGANIZER: "Người tổ chức",
  INTERVIEWER: "Người phỏng vấn",
};
export const interviewStyles = {
  PENDING: {
    label: "Đang chờ",
    color: "bg-amber-50 text-amber-900 ring-amber-400",
  },
  SCHEDULED: {
    label: "Đã lên lịch",
    color: "bg-accent-soft text-accent ring-accent",
  },
  COMPLETED: {
    label: "Đã hoàn tất",
    color: "bg-sky-100 text-sky-900 ring-sky-500",
  },
  CANCELLED: {
    label: "Đã hủy",
    color: "bg-rose-100 text-rose-900 ring-rose-500",
  },
  ERROR: {
    label: "Lỗi đặt lịch",
    color: "bg-slate-200 text-slate-800 ring-slate-500",
  },
};

export function interviewStyle(status: string) {
  return (
    interviewStyles[status as keyof typeof interviewStyles] ?? {
      label: status,
      color: "bg-canvas text-ink ring-line",
    }
  );
}
