import { TokenInput } from "./TokenInput";

export function InterviewerEmailsField({
  name,
  initialEmails = [],
}: {
  name: string;
  initialEmails?: string[];
}) {
  return (
    <TokenInput
      name={name}
      initialValues={initialEmails}
      label="Email người phỏng vấn"
      email
    />
  );
}
