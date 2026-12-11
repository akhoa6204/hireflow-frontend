import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { intakeTitle } from "../src/pages/communication/IntakeQueuePanel";
import { daysLeft, TalentCandidates } from "../src/pages/talent/TalentCandidates";

afterEach(cleanup);

describe("intake and talent screens", () => {
  it("prefers the applicant name over the mail subject", () => {
    expect(intakeTitle({ source: "GMAIL", payload: { subject: "Ứng tuyển BA", person: { fullName: "Trần Minh" } } })).toBe("Trần Minh");
    expect(intakeTitle({ source: "GMAIL", payload: { subject: "Ứng tuyển BA" } })).toBe("Ứng tuyển BA");
    expect(intakeTitle({ source: "GOOGLE_FORMS", payload: {} })).toBe("Google Forms");
  });

  it("counts remaining retention days", () => {
    const now = Date.parse("2026-12-11T00:00:00Z");
    expect(daysLeft("2026-12-18T00:00:00Z", now)).toBe(7);
    expect(daysLeft("2026-12-10T00:00:00Z", now)).toBe(0);
  });

  it("lists talent with skills, expiry and a revoke action", () => {
    const expiresAt = new Date(Date.now() + 5 * 86_400_000).toISOString();
    const model = {
      q: {
        isLoading: false,
        isError: false,
        data: {
          data: [
            {
              id: "t1",
              expiresAt,
              application: { id: "a1", level: "Senior", skills: ["SQL", "Figma"], candidate: { fullName: "Phạm Thu Hà", normalizedEmail: "ha@example.test" }, job: { title: "Product Designer" } },
            },
          ],
          meta: { total: 1 },
        },
      },
      filterJobOptions: [],
      applyFilters: () => {},
      page: 1,
      pages: 1,
      setPage: () => {},
      setPendingRevokeId: () => {},
    };
    render(
      <MemoryRouter>
        <TalentCandidates model={model as never} />
      </MemoryRouter>,
    );
    expect(screen.getByText("1 ứng viên trong thời hạn lưu")).toBeTruthy();
    expect(screen.getAllByText("Còn 5 ngày").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Gỡ khỏi danh sách" }).length).toBeGreaterThan(0);
  });
});
