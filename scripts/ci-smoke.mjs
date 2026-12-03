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
  await page.goto(origin + "/feedback");
  await page.getByRole("main").waitFor();
  assert.equal(new URL(page.url()).pathname, "/feedback");
  console.log("SPA routing, mobile 404, private routes and public feedback passed.");
} finally {
  await browser?.close();
  server.kill();
}
