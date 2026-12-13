import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:4190";
const server = spawn(process.execPath, [
  "node_modules/vite/bin/vite.js", "preview",
  "--host", "127.0.0.1", "--port", "4190", "--strictPort",
], { stdio: "inherit" });

let browser;
try {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      execFileSync("curl", ["-fsS", "--max-time", "2", origin], { stdio: "ignore" });
      break;
    } catch (error) {
      if (attempt === 29) throw new Error("Vite preview did not start.", { cause: error });
    }
    if (server.exitCode !== null) throw new Error("Vite preview exited.");
    await setTimeout(500);
  }
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route("**/auth/refresh", route => route.fulfill({ status: 401, json: {} }));
  await page.goto(origin + "/does-not-exist");
  await page.getByRole("heading", { name: "Không tìm thấy trang" }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.equal(await page.getByText("/does-not-exist", { exact: true }).count(), 1);
  await page.getByRole("link", { name: "Về trang chủ" }).click();
  await page.waitForURL(origin + "/");
  await page.goto(origin + "/applications");
  await page.waitForURL("**/login");
  await page.getByRole("heading", { name: "Chào mừng trở lại" }).waitFor();
  const loginHeader = page.getByRole("banner");
  assert.equal(await loginHeader.getByRole("link", { name: "HireFlow home" }).getAttribute("href"), "/");
  assert.equal(await loginHeader.getByRole("link", { name: "Trang chủ", exact: true }).count(), 0);
  assert.equal(await page.getByRole("contentinfo").getByRole("link", { name: "Privacy Policy", exact: true }).getAttribute("href"), "/privacy");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.goto(origin + "/feedback");
  await page.getByRole("main").waitFor();
  assert.equal(new URL(page.url()).pathname, "/feedback");
  await page.goto(origin);
  await page.getByRole("heading", { name: "Nhận. Lọc. Hẹn. Chốt." }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.equal(await page.getByRole("link", { name: "Đăng nhập", exact: true }).getAttribute("href"), "/login");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy Policy", exact: true }).click();
  await page.waitForURL("**/privacy");
  await page.getByRole("heading", { name: "HireFlow Privacy Policy" }).waitFor();
  await page.getByRole("link", { name: /Limited Use requirements/ }).waitFor();
  await page.goto(origin + "/terms");
  await page.getByRole("heading", { name: "HireFlow Terms of Service" }).waitFor();
  await page.goto(origin + "/data-deletion");
  await page.getByRole("heading", { name: "Request HireFlow data deletion" }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  const deletionLink = await page.getByRole("link", { name: /Send a deletion request/ }).getAttribute("href");
  assert.match(deletionLink, /^mailto:khoaanh662004@gmail\.com\?/);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin);
  await page.getByRole("heading", { name: "Nhận. Lọc. Hẹn. Chốt." }).waitFor();
  const logos = page.locator("main img");
  await logos.evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  assert.equal(await page.locator("#du-lieu dt").count(), 5);
  assert.equal(await page.locator("#du-lieu dt img").count(), 5);
  for (const id of ["nhan", "loc", "hen", "chot"]) assert.equal(await page.locator(`#${id}`).count(), 1);
  const loginLinks = page.getByRole("link", { name: /Vào không gian làm việc/ });
  assert.equal(await loginLinks.count(), 2);
  for (const href of await loginLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href")))) assert.equal(href, "/login");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("navigation", { name: "Chính sách" }).waitFor();
  assert.match(await footer.getByRole("link", { name: "Hỗ trợ" }).getAttribute("href"), /^mailto:/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1440);
  const signedIn = await browser.newPage();
  await signedIn.route("**/api/v1/**", (route) => {
    const headers = {
      "access-control-allow-origin": origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
    };
    const path = new URL(route.request().url()).pathname;
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (path.endsWith("/auth/refresh"))
      return route.fulfill({ headers, json: { accessToken: "smoke-token" } });
    if (path.endsWith("/me"))
      return route.fulfill({
        headers,
        json: { id: "smoke-admin", fullName: "Smoke Admin", email: "smoke@example.test", role: "ADMIN", groupId: null, status: "ACTIVE" },
      });
    return route.fulfill({ headers, json: [] });
  });
  await signedIn.goto(origin);
  await signedIn.waitForURL("**/dashboard");
  assert.equal(await signedIn.getByRole("heading", { name: "Nhận. Lọc. Hẹn. Chốt." }).count(), 0);
  await signedIn.setViewportSize({ width: 390, height: 844 });
  const quickNav = signedIn.getByRole("navigation", { name: "Điều hướng nhanh" });
  await quickNav.waitFor();
  assert.equal(await quickNav.getByRole("link", { name: "Cấu hình" }).count(), 1);
  assert.equal(await signedIn.evaluate(() => document.documentElement.scrollWidth), 390);
  await signedIn.setViewportSize({ width: 1280, height: 800 });
  await signedIn.goto(origin + "/login");
  await signedIn.waitForURL("**/dashboard");
  await signedIn.goto(origin + "/privacy");
  await signedIn.getByRole("heading", { name: "HireFlow Privacy Policy" }).waitFor();
  await signedIn.close();
  console.log("SPA routing, private routes, mobile 404 and public verification pages passed.");
} finally {
  await browser?.close();
  server.kill();
}
