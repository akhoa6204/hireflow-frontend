import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { LandingPage } from "../src/pages/public/landing";

afterEach(cleanup);

const renderLanding = () => render(<MemoryRouter><LandingPage /></MemoryRouter>);

it("leads with the four recruiting steps and sends every primary action to login", () => {
  renderLanding();
  screen.getByRole("heading", { level: 1, name: /^Nhận\.\s+Lọc\.\s+Hẹn\.\s+Chốt\.$/ });
  const logins = screen.getAllByRole("link", { name: /Đăng nhập|Vào không gian làm việc/ });
  expect(logins.length).toBe(3);
  logins.forEach((link) => expect(link.getAttribute("href")).toBe("/login"));
});

it("explains each Google tool next to its logo and links the policies", () => {
  const { container } = renderLanding();
  const terms = container.querySelectorAll("#du-lieu dt");
  expect(Array.from(terms, (term) => term.textContent)).toEqual([
    "Gmail", "Google Forms", "Google Drive", "Google Calendar", "Google Meet",
  ]);
  terms.forEach((term) => expect(term.querySelector("img")?.getAttribute("alt")).toBe(""));
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).getByRole("link", { name: "Privacy Policy" }).getAttribute("href")).toBe("/privacy");
  expect(within(footer).getByRole("link", { name: "Hỗ trợ" }).getAttribute("href")).toMatch(/^mailto:/);
});
