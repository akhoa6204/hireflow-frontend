import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { WeekView } from "../src/pages/interviews/WeekView";
import { dayKey, weekStart, weekTitle } from "../src/pages/interviews/week";

afterEach(cleanup);

describe("weekly interview calendar", () => {
  it("computes Vietnam weeks starting on Monday", () => {
    // Sunday 2026-12-13 20:00 UTC is Monday 2026-12-14 03:00 in Vietnam.
    const start = weekStart(Date.parse("2026-12-13T20:00:00Z"));
    expect(new Date(start).toISOString()).toBe("2026-12-13T17:00:00.000Z");
    expect(weekTitle(start)).toBe("Tuần 14–20/12/2026");
    expect(dayKey("2026-12-13T17:30:00Z")).toBe("2026-12-14");
  });

  it("shows attendee responses when an interview is selected", () => {
    const start = weekStart(Date.parse("2026-12-15T03:00:00Z"));
    const row = {
      id: "i1",
      applicationId: "a1",
      startAt: "2026-12-15T03:30:00Z",
      endAt: "2026-12-15T04:30:00Z",
      mode: "ONLINE",
      status: "SCHEDULED",
      round: 2,
      meetLink: "https://meet.example.test/x",
      coordinator: { fullName: "Lan Nguyễn" },
      application: { id: "a1", ownerId: "u1", candidate: { fullName: "Lê Quốc Bảo" }, job: { title: "Business Analyst", code: "BA-11" } },
      attendees: [
        { id: "c", email: "c@example.test", type: "CANDIDATE", response: "ACCEPTED", name: null },
        { id: "p", email: "p@example.test", type: "INTERVIEWER", response: "NEEDS_ACTION", name: "Huy Phạm" },
      ],
    };
    function Harness() {
      const [focus, setFocus] = useState("");
      return (
        <WeekView
          rows={[row]}
          start={start}
          focus={focus}
          onFocus={setFocus}
          user={{ id: "u1", role: "HR_LEAD", fullName: "Lan", email: "l@example.test", groupId: "g", status: "ACTIVE" } as never}
          action={{ busy: false, run: async () => undefined } as never}
          onEdit={() => {}}
        />
      );
    }
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <Harness />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Lê Quốc Bảo/ }));
    const panel = screen.getByRole("complementary", { name: "Chi tiết lịch" });
    expect(within(panel).getByText("Business Analyst · Vòng 2")).toBeTruthy();
    expect(within(panel).getByText("Huy Phạm")).toBeTruthy();
    expect(within(panel).getByText("Chưa phản hồi")).toBeTruthy();
    expect(within(panel).getByRole("link", { name: "Vào Google Meet" })).toBeTruthy();
  });
});
