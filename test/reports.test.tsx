import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { conversion, ownerRows, ReportResults } from "../src/pages/dashboard/ReportResults";
import { rangeBounds } from "../src/pages/dashboard/report-range";
import type { ReportData } from "../src/pages/dashboard/report-types";

afterEach(cleanup);

const data: ReportData = {
  scope: "group",
  totals: { applications: 40, active: 22, hired: 3, rejected: 15 },
  timeToHire: { avgDays: 18.5, hires: 3 },
  funnel: [
    { stage: "SCREENING", count: 40 },
    { stage: "INTERVIEW", count: 18 },
    { stage: "EVALUATION", count: 9 },
    { stage: "OFFER", count: 4 },
    { stage: "HIRED", count: 3 },
  ],
  hiredBySource: [{ source: "GMAIL", count: 2 }, { source: "MANUAL", count: 1 }],
  jobs: [{ jobGroupId: "g1", job: { id: "j1", title: "QA Engineer", code: "QA-07", status: "OPEN" }, quota: 3, applications: 12, hired: 1, hiredAllTime: 2 }],
  owners: [
    { ownerId: "u1", ownerName: "Huy Phạm", status: "SCREENING", _count: { _all: 5 } },
    { ownerId: "u1", ownerName: "Huy Phạm", status: "HIRED", _count: { _all: 2 } },
    { ownerId: "u2", ownerName: "Lan Nguyễn", status: "INTERVIEW", _count: { _all: 3 } },
  ],
  sources: [{ source: "GMAIL", _count: { _all: 25 } }],
};

describe("recruitment report", () => {
  it("computes Vietnam date ranges with an exclusive end", () => {
    const now = Date.parse("2026-12-10T18:30:00Z"); // 11/12/2026 01:30 in Vietnam
    const last30 = rangeBounds("30d", now, { from: "", to: "" });
    expect(last30.from).toBe("2026-11-11T17:00:00.000Z");
    expect(last30.to).toBe("2026-12-11T17:00:00.000Z");
    expect(rangeBounds("quarter", now, { from: "", to: "" }).from).toBe("2026-09-30T17:00:00.000Z");
    expect(rangeBounds("custom", now, { from: "2026-12-01", to: "2026-12-05" }).label).toBe("01/12/2026 – 05/12/2026");
  });

  it("summarises owners and conversion", () => {
    expect(conversion(data)).toBe(7.5);
    expect(ownerRows(data).map((row) => [row.name, row.total])).toEqual([["Huy Phạm", 7], ["Lan Nguyễn", 3]]);
  });

  it("hides the owner breakdown for recruiters", () => {
    const { rerender } = render(<MemoryRouter><ReportResults data={data} mine={false} /></MemoryRouter>);
    expect(screen.getByText("Theo người phụ trách")).toBeTruthy();
    expect(screen.getByText("18,5 ngày")).toBeTruthy();
    rerender(<MemoryRouter><ReportResults data={data} mine /></MemoryRouter>);
    expect(screen.queryByText("Theo người phụ trách")).toBeNull();
  });
});
