import {
  Button, Field, Panel, Select
} from "../../components/ui";
import type { FormEventHandler } from "react";

export function CandidateInterviewForm({ mode, setMode, busy, scheduleInterview }: {
  mode: string;
  setMode: (mode: string) => void;
  busy: boolean;
  scheduleInterview: FormEventHandler<HTMLFormElement>;
}) {
  return (
    <Panel title="Đặt lịch phỏng vấn">
      <form
        className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] items-end"
        onSubmit={scheduleInterview}
      >
        <Field label="Bắt đầu" name="start" type="datetime-local" />
        <Field label="Kết thúc" name="end" type="datetime-local" />
        <Select
          label="Hình thức"
          value={mode}
          onChange={setMode}
          options={[
            ["ONLINE", "Google Meet"],
            ["OFFLINE", "Tại văn phòng"],
          ]}
        />
        {mode === "OFFLINE" && (
          <Field label="Địa điểm" name="location" />
        )}
        <Field
          label="Email người phỏng vấn, cách nhau bằng dấu phẩy"
          name="emails"
        />
        <Button disabled={busy}>Tạo lịch</Button>
      </form>
    </Panel>
  );
}
