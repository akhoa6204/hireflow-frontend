import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("../src/hooks/useAuth", () => ({
  useAuth: () => ({ login: vi.fn(), finishPasswordReset: vi.fn() }),
}));

import { Login } from "../src/pages/auth/Login";
import { PrivacyPage, TermsPage } from "../src/pages/public/PublicSite";

afterEach(cleanup);

const renderAt = (path: string, page: ReactNode) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
    </QueryClientProvider>,
  );

it("shows the login form without a login link in the header", () => {
  renderAt("/login", <Login />);
  screen.getByRole("heading", { level: 1, name: "Chào mừng trở lại" });
  expect(screen.getByLabelText("Email").getAttribute("autocomplete")).toBe("username");
  const password = screen.getByLabelText("Mật khẩu");
  expect(password.getAttribute("type")).toBe("password");
  fireEvent.click(screen.getByRole("button", { name: /Hiện\s*mật khẩu/ }));
  expect(password.getAttribute("type")).toBe("text");
  screen.getByRole("button", { name: /^Đăng nhập/ });
  expect(within(screen.getByRole("banner")).queryByRole("link", { name: /Đăng nhập/ })).toBeNull();
  expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Privacy Policy" }).getAttribute("href")).toBe("/privacy");
});

it("numbers the policy pages and marks the current one", () => {
  renderAt("/terms", <TermsPage />);
  screen.getByRole("heading", { level: 1, name: "HireFlow Terms of Service" });
  screen.getByText("CHÍNH SÁCH · 02 / 03");
  const nav = screen.getByRole("navigation", { name: "Chính sách và dữ liệu" });
  expect(within(nav).getByRole("link", { name: /Terms of Service/ }).getAttribute("aria-current")).toBe("page");
  cleanup();
  renderAt("/privacy", <PrivacyPage />);
  screen.getByRole("link", { name: /Limited Use requirements/ });
});
