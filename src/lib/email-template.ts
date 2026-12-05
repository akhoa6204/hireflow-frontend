export function templateNeedsInterview(template?: {
  subject?: string;
  body?: string;
}) {
  return [template?.subject, template?.body].some((text) =>
    /\{\{(?:interviewTime|interviewLocation|meetingLink)\}\}/.test(text ?? ""),
  );
}
