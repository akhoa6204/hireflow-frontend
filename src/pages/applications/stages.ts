export const stageLabels: Record<string, string> = {
  SCREENING: "Sàng lọc",
  INTERVIEW: "Phỏng vấn",
  EVALUATION: "Đánh giá",
  OFFER: "Đề nghị",
  HIRED: "Đã tuyển",
  REJECTED: "Từ chối",
  WITHDRAWN: "Rút hồ sơ",
};

/** Stage moves the backend allows. OFFER goes through a decision proposal, HIRED is for HR leads. */
export const pipelineActions: Record<string, string[]> = {
  SCREENING: ["INTERVIEW", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["EVALUATION", "REJECTED", "WITHDRAWN"],
  EVALUATION: ["OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "REJECTED", "WITHDRAWN"],
};

export const sourceOptions: [string, string][] = [
  ["GMAIL", "Gmail"],
  ["GOOGLE_FORMS", "Google Forms"],
  ["ZALO", "Zalo"],
  ["FACEBOOK", "Facebook"],
  ["TALENT_REINVITE", "Mời tái ứng tuyển"],
  ["MANUAL", "Nguồn khác"],
];
