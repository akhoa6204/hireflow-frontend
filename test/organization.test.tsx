import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { groupLead } from "../src/pages/organization/Groups";
import { lastLogin, OrganizationUsersTable } from "../src/pages/organization/OrganizationUsersTable";

afterEach(cleanup);

describe("organization screens", () => {
  it("describes the last sign-in", () => {
    const now = Date.parse("2026-12-11T05:00:00Z");
    expect(lastLogin(null, now)).toBe("Chưa đăng nhập");
    expect(lastLogin("2026-12-11T02:12:00Z", now)).toBe("Hôm nay 09:12");
    expect(lastLogin("2026-12-08T02:00:00Z", now)).toBe("3 ngày trước");
  });

  it("finds the active lead of a group", () => {
    const group = { users: [{ role: "HR_LEAD", status: "DEACTIVATED", fullName: "Cũ" }, { role: "HR_LEAD", status: "ACTIVE", fullName: "Lan" }] };
    expect(groupLead(group)?.fullName).toBe("Lan");
    expect(groupLead({ users: [] })).toBeUndefined();
  });

  it("filters accounts by status tab and shows workload columns", () => {
    const setFilter = vi.fn();
    const model = {
      u: { id: "admin", role: "ADMIN" },
      q: { isLoading: false, isError: false, data: { data: [{ id: "u1", fullName: "Huy Phạm", email: "huy@example.test", role: "RECRUITER", status: "ACTIVE", group: { name: "Kỹ thuật" }, google: { status: "CONNECTED" }, lastLoginAt: null }], meta: { total: 1 } } },
      a: { busy: false },
      deactivateUser: vi.fn(),
      filters: { status: "", role: "", groupId: "", search: "" },
      setFilter,
      summary: { data: { statuses: [{ status: "ACTIVE", _count: { _all: 8 } }, { status: "INVITED", _count: { _all: 2 } }] } },
      groupOptions: [["g1", "Kỹ thuật"]],
      page: 1,
      pages: 1,
      setPage: vi.fn(),
    };
    render(<MemoryRouter><OrganizationUsersTable model={model as never} /></MemoryRouter>);
    expect(screen.getByRole("tab", { name: /Tất cả\s*10/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: /Chờ kích hoạt/ }));
    expect(setFilter).toHaveBeenCalledWith("status", "INVITED");
    expect(screen.getAllByText("Kỹ thuật").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Vô hiệu hóa Huy Phạm" })).toBeTruthy();
  });
});
