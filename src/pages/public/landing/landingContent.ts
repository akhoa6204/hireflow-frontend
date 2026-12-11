export type GoogleToolId = "gmail" | "forms" | "drive" | "calendar" | "meet";

export interface GoogleTool {
  id: GoogleToolId;
  name: string;
  shortName: string;
  purpose: string;
}

export interface HeroWord {
  word: string;
  note: string;
  logos: string[];
  highlight?: boolean;
}

export interface ChapterTag {
  label: string;
  tool?: GoogleToolId;
}

export interface Chapter {
  id: string;
  index: string;
  word: string;
  title: string;
  body: string;
  tags: ChapterTag[];
  highlight?: boolean;
}

export const googleLogo = (id: GoogleToolId) => `/branding/google/${id}.svg`;
export const hireflowSymbol = "/branding/hireflow-symbol.svg";

export const googleTools: GoogleTool[] = [
  { id: "gmail", name: "Gmail", shortName: "Gmail", purpose: "Đọc thư và CV ứng tuyển, theo dõi phản hồi, gửi thư từ hộp thư đã kết nối." },
  { id: "forms", name: "Google Forms", shortName: "Forms", purpose: "Đồng bộ câu trả lời từ biểu mẫu tuyển dụng bạn chọn." },
  { id: "drive", name: "Google Drive", shortName: "Drive", purpose: "Đọc CV đính kèm trong biểu mẫu; sao lưu CV vào thư mục nhóm nếu bật." },
  { id: "calendar", name: "Google Calendar", shortName: "Calendar", purpose: "Tạo, cập nhật lịch phỏng vấn và đồng bộ phản hồi tham dự." },
  { id: "meet", name: "Google Meet", shortName: "Meet", purpose: "Tạo link cho buổi phỏng vấn trực tuyến." },
];

export const heroWords: HeroWord[] = [
  { word: "Nhận.", note: "CV từ Gmail, Forms thành hồ sơ", logos: [googleLogo("gmail"), googleLogo("forms")] },
  { word: "Lọc.", note: "đọc CV, ghi chú ngay trong app", logos: [hireflowSymbol] },
  { word: "Hẹn.", note: "lịch Calendar kèm link Meet", logos: [googleLogo("calendar"), googleLogo("meet")] },
  { word: "Chốt.", note: "nhận xét, đề nghị, đã tuyển", logos: [hireflowSymbol], highlight: true },
];

export const chapters: Chapter[] = [
  {
    id: "nhan",
    index: "01 / TIẾP NHẬN",
    word: "Nhận.",
    title: "Hồ sơ tự tìm đến đúng chỗ.",
    body: "Thư ứng tuyển trong hộp thư và câu trả lời Google Forms được đọc, CV được lưu, ứng viên được gắn đúng vị trí đang tuyển. Không còn tải file và đổi tên bằng tay.",
    tags: [{ label: "Gmail", tool: "gmail" }, { label: "Google Forms", tool: "forms" }, { label: "Google Drive", tool: "drive" }],
  },
  {
    id: "loc",
    index: "02 / SÀNG LỌC",
    word: "Lọc.",
    title: "Đọc CV, ghi chú, chuyển vòng.",
    body: "Xem CV ngay trong ứng dụng, để lại ghi chú cho đồng nghiệp và chuyển ứng viên sang vòng tiếp theo. Cả nhóm thấy cùng một trạng thái.",
    tags: [{ label: "Sàng lọc" }, { label: "Ghi chú" }, { label: "Lịch sử hồ sơ" }],
  },
  {
    id: "hen",
    index: "03 / PHỎNG VẤN",
    word: "Hẹn.",
    title: "Một bước là có lịch phỏng vấn.",
    body: "Chọn giờ, HireFlow tạo sự kiện Google Calendar, link Meet và gửi lời mời cho ứng viên lẫn người phỏng vấn. Phản hồi tham dự tự đồng bộ.",
    tags: [{ label: "Google Calendar", tool: "calendar" }, { label: "Google Meet", tool: "meet" }, { label: "Lịch tháng" }],
  },
  {
    id: "chot",
    index: "04 / QUYẾT ĐỊNH",
    word: "Chốt.",
    title: "Quyết định dựa trên nhận xét thật.",
    body: "Người phỏng vấn chấm điểm kỹ thuật, giao tiếp, giải quyết vấn đề. HR so sánh, gửi đề nghị và đánh dấu đã tuyển.",
    tags: [{ label: "Đánh giá" }, { label: "Đề nghị" }, { label: "Đã tuyển" }],
    highlight: true,
  },
];

export const retiredTasks = [
  "Bảng tính theo dõi v7.",
  "Chuyển tiếp email CV.",
  "Nhắn hỏi lịch trống.",
  "Nhận xét trong nhóm chat.",
];

export const landingContainer = "mx-auto w-full max-w-[82.5rem] px-5 sm:px-8";
export const darkAction =
  "inline-flex min-h-14 items-center justify-center gap-2.5 bg-ink px-7 text-[1.0625rem] font-bold text-white no-underline hover:bg-accent";
