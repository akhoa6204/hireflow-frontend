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
  await page.getByRole("link", { name: "Về trang tổng quan" }).click();
  await page.waitForURL("**/login");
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
  await page.getByRole("heading", { name: "Quản lý tuyển dụng với HireFlow" }).waitFor();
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
  await page.getByRole("figure").waitFor();
  const logos = page.locator('#google-tools img, figure img');
  await logos.evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  assert.equal(await page.locator("#google-tools article").count(), 3);
  assert.equal(await page.getByRole("link", { name: "Xem tích hợp Google" }).count(), 0);
  const orbit = page.locator("figure .integration-tool");
  assert.equal(await orbit.count(), 5);
  assert.equal(await orbit.first().evaluate((node) => getComputedStyle(node).animationIterationCount), "infinite");
  assert.equal(await page.getByRole("figure").getByRole("button").count(), 0);
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("navigation", { name: "Sản phẩm" }).waitFor();
  await footer.getByRole("navigation", { name: "Chính sách" }).waitFor();
  await footer.getByRole("heading", { name: "Liên hệ hỗ trợ" }).waitFor();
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
  assert.equal(await signedIn.getByRole("heading", { name: "Quản lý tuyển dụng với HireFlow" }).count(), 0);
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
