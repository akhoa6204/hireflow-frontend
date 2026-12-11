import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, Pagination, Select } from "../src/components/ui";
import { split } from "../src/lib/format";
import { useState } from "react";
import { initialJobFields, JobFields } from "../src/pages/jobs/JobFields";
import { ProtectedRoute } from "../src/routes/ProtectedRoute";

const state = vi.hoisted(() => ({
  user: null as null | { role: string },
  loading: false,
}));
vi.mock("../src/hooks/useAuth", () => ({ useAuth: () => state }));
afterEach(() => {
  cleanup();
  state.user = null;
  state.loading = false;
});

describe("protected route", () => {
  function open() {
    render(
      <MemoryRouter initialEntries={["/users"]}>
        <Routes>
          <Route element={<ProtectedRoute section="/users" />}>
            <Route path="/users" element={<p>Accounts</p>} />
          </Route>
          <Route path="/login" element={<p>Sign in</p>} />
          <Route path="/dashboard" element={<p>Workspace dashboard</p>} />
        </Routes>
      </MemoryRouter>,
    );
  }
  it("redirects a guest to login", () => {
    open();
    expect(screen.getByText("Sign in")).toBeTruthy();
  });
  it("keeps a recruiter out of Users", () => {
    state.user = { role: "RECRUITER" };
    open();
    expect(screen.getByText("Workspace dashboard")).toBeTruthy();
  });
  it("shows the skeleton state while restoring a session", () => {
    state.loading = true;
    open();
    expect(screen.getByRole("status").textContent).toContain(
      "Đang khôi phục phiên",
    );
  });
  it("allows an admin to open Users", () => {
    state.user = { role: "ADMIN" };
    open();
    expect(screen.getByText("Accounts")).toBeTruthy();
  });
});

it("uses real form data for a job selection", () => {
  render(
    <form aria-label="mapping">
      <Select
        label="Job"
        name="job"
        options={[["backend", "Backend Developer"]]}
      />
    </form>,
  );
  fireEvent.change(screen.getByLabelText("Job"), {
    target: { value: "backend" },
  });
  expect(
    new FormData(
      screen.getByRole("form", { name: "mapping" }) as HTMLFormElement,
    ).get("job"),
  ).toBe("backend");
});

it("shows a semantic empty table and changes the requested page", () => {
  const onChange = vi.fn();
  render(
    <>
      <DataTable<{ id: string }>
        rows={[]}
        columns={[["Mã", (row) => row.id]]}
      />
      <Pagination page={2} pages={4} onChange={onChange} />
    </>,
  );
  expect(screen.getByRole("columnheader", { name: "Mã" })).toBeTruthy();
  expect(screen.getByText("Chưa có dữ liệu.")).toBeTruthy();
  expect(screen.getByText("Trang 2 / 4")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Sau/ }));
  expect(onChange).toHaveBeenCalledWith(3);
  fireEvent.click(screen.getByRole("button", { name: /Trước/ }));
  expect(onChange).toHaveBeenCalledWith(1);
});

it("submits JD fields using API keys and accepts empty skills", () => {
  function JobForm() {
    const [values, setValues] = useState(() =>
      initialJobFields({
        title: "Backend Developer",
        skills: ["TypeScript"],
        headcount: 5,
      }),
    );
    return (
      <form aria-label="Chỉnh sửa vị trí">
        <JobFields
          values={values}
          initialSkills={["TypeScript"]}
          onChange={(field, value) =>
            setValues((current) => ({ ...current, [field]: value }))
          }
          onSkillsChange={() => {}}
        />
      </form>
    );
  }
  render(<JobForm />);
  fireEvent.change(screen.getByLabelText("JD"), {
    target: { value: "JD đã cập nhật" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Xóa TypeScript" }));
  const fields = new FormData(
    screen.getByRole("form", { name: "Chỉnh sửa vị trí" }) as HTMLFormElement,
  );
  expect(fields.get("title")).toBe("Backend Developer");
  expect(fields.get("headcount")).toBe("5");
  expect(fields.get("description")).toBe("JD đã cập nhật");
  expect(fields.get("skills")).toBe("");
  expect(split("")).toEqual([]);
  expect(split(undefined)).toEqual([]);
});
