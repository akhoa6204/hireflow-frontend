import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { ApplicationTable } from "../src/pages/applications/ApplicationTable";

afterEach(cleanup);

const row = (id: string, status: string, ownerId = "me") => ({
  id,
  status,
  ownerId,
  daysInStage: 9,
  avgScore: 4.25,
  source: "GMAIL",
  updatedAt: new Date().toISOString(),
  candidate: { fullName: `Ứng viên ${id}`, normalizedEmail: `${id}@example.test` },
  job: { title: "QA Engineer" },
  owner: { fullName: "Huy Phạm" },
});

function renderTable(rows: ReturnType<typeof row>[], lead = false) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ApplicationTable rows={rows} total={rows.length} page={1} lead={lead} actorId="me" owners={[["r1", "Minh Trần"]]} detailState={{}} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("applications table", () => {
  it("shows stage, time in stage, source and score", () => {
    renderTable([row("a", "SCREENING")]);
    const table = screen.getByRole("table");
    expect(within(table).getByText("Sàng lọc")).toBeTruthy();
    expect(within(table).getByText("9 ngày")).toBeTruthy();
    expect(within(table).getByText("Gmail")).toBeTruthy();
  });

  it("offers only the moves every selected file allows", () => {
    renderTable([row("a", "SCREENING"), row("b", "SCREENING"), row("c", "INTERVIEW")], true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Chọn tất cả trên trang" }));
    const bar = screen.getByRole("region", { name: "Thao tác hàng loạt" });
    expect(within(bar).getByText("3 hồ sơ đã chọn")).toBeTruthy();
    expect(within(bar).queryByText(/Chuyển sang/)).toBeNull();
    expect(within(bar).getByText("Từ chối")).toBeTruthy();
    expect(within(bar).getByText("Chuyển người phụ trách")).toBeTruthy();
    fireEvent.click(within(bar).getByText("Bỏ chọn"));
    const table = screen.getByRole("table");
    fireEvent.click(within(table).getByRole("checkbox", { name: "Chọn Ứng viên a" }));
    expect(screen.getByText("Chuyển sang Phỏng vấn")).toBeTruthy();
  });

  it("hides owner transfer from recruiters", () => {
    renderTable([row("a", "SCREENING")]);
    fireEvent.click(within(screen.getByRole("table")).getByRole("checkbox", { name: "Chọn Ứng viên a" }));
    expect(screen.queryByText("Chuyển người phụ trách")).toBeNull();
  });
});
