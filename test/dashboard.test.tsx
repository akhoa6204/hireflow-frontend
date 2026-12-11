import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { KpiStrip, TaskList } from "../src/components/erp";
import { AdminOverview } from "../src/pages/dashboard/AdminOverview";
import { daysFrom } from "../src/pages/dashboard/format";
import type { AdminSummary } from "../src/pages/dashboard/types";

afterEach(cleanup);

const admin: AdminSummary = {
  role: "ADMIN",
  accounts: { statuses: [], roles: [{ role: "RECRUITER", _count: { _all: 4 } }] },
  kpis: { activeAccounts: 5, invitedAccounts: 1, groups: 1, groupsWithoutLead: 1, openJobs: 2, activeApplications: 9, newApplications: 3 },
  integrations: {
    google: { enabled: true, configured: true },
    smtp: { enabled: false, configured: true },
    cloudinary: { enabled: false, configured: false },
  },
  tasks: {
    staleInvites: [],
    groupsWithoutLead: [{ id: "g1", name: "Dữ liệu" }],
    groupsWithoutBackup: [],
    leadTransitions: [],
    deactivatedOwners: [],
  },
  groups: [{ id: "g1", name: "Dữ liệu", lead: null, members: 2, openJobs: 2, activeApplications: 9, driveBackup: false, leadTransitionPending: false }],
};

describe("dashboard building blocks", () => {
  it("formats KPI values and notes", () => {
    render(<KpiStrip items={[{ label: "Hồ sơ", value: 1200, note: "+3", tone: "good" }, { label: "Thời gian", value: null }]} />);
    expect(screen.getByText("1.200")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("links each task to its action and shows an empty state", () => {
    const { rerender } = render(
      <MemoryRouter>
        <TaskList
          empty="Không có việc"
          tasks={[{ key: "a", tag: "Hộp thư", tone: "gray", title: "3 hồ sơ chưa gán", action: { to: "/inbox", label: "Gán vị trí" } }]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Gán vị trí →" }).getAttribute("href")).toBe("/inbox");
    rerender(
      <MemoryRouter>
        <TaskList empty="Không có việc" tasks={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Không có việc")).toBeTruthy();
  });

  it("shows admin tasks, integration states and groups without a lead", () => {
    render(
      <MemoryRouter>
        <AdminOverview data={admin} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Chỉ định →" }).getAttribute("href")).toBe("/groups/g1");
    expect(screen.getByText("1 / 3")).toBeTruthy();
    expect(screen.getByText("Đang tắt")).toBeTruthy();
    const table = screen.getByRole("table");
    expect(within(table).getByText("Chưa có")).toBeTruthy();
  });

  it("counts days relative to now", () => {
    const now = new Date("2026-12-11T00:00:00Z");
    expect(daysFrom("2026-12-20T00:00:00Z", now)).toBe(9);
    expect(daysFrom("2026-12-10T00:00:00Z", now)).toBe(-1);
  });
});
