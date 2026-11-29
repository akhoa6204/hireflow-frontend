import { expect, test } from "@playwright/test";

test("Google status stays visible in the workspace and explains lost access on mobile", async ({ page }) => {
  let connection = "CONNECTED";
  await page.route("**/api/v1/google/status", async (route) => {
    if (route.request().method() === "OPTIONS") return route.continue();
    await route.fulfill({ json: {
      email: "recruiter1@hireflow.test",
      status: connection,
      scopes: ["https://www.googleapis.com/auth/gmail.readonly"],
      hasGroup: true,
      mailSyncEnabled: true,
    } });
  });
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("recruiter1@hireflow.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("12345");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page.getByRole("link", { name: "Gmail đã kết nối", exact: true })).toBeVisible();

  connection = "ERROR";
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  await expect(page.getByText("Google đã từ chối quyền truy cập.", { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: /Google đã từ chối quyền truy cập/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  const menu = page.locator("#workspace-navigation");
  await page.getByRole("button", { name: "Điều hướng", exact: true }).click();
  await expect(menu).toBeVisible();
  await expect.poll(async () => {
    const bounds = await menu.boundingBox();
    return bounds ? Math.round(bounds.y + bounds.height) : 0;
  }).toBe(812);
  await page.getByRole("button", { name: "Đóng điều hướng", exact: true }).click();
  await expect(menu).toBeHidden();
  await page.getByRole("link", { name: "Quản lý kết nối", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kết nối Google", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Kết nối lại Google", exact: true })).toBeVisible();
});
