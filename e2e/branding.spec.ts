import { expect, test } from "@playwright/test";

for (const viewport of [
  { name: "desktop", width: 1440, height: 900, illustration: true },
  { name: "tablet", width: 820, height: 1180, illustration: true },
  { name: "mobile", width: 375, height: 812, illustration: false },
]) {
  test(`branded login fits ${viewport.name}`, async ({ page }, info) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Chào mừng trở lại" })).toBeVisible();
    const illustration = page.locator('img[src$="/login-illustration.svg"]');
    if (viewport.illustration) await expect(illustration).toBeVisible();
    else await expect(illustration).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    await page.screenshot({ path: info.outputPath(`login-${viewport.name}.png`), fullPage: true });
    const password = page.getByLabel("Mật khẩu", { exact: true });
    await password.fill("sample-password");
    await page.getByRole("button", { name: "Hiện mật khẩu" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Ẩn mật khẩu" }).click();
    await expect(password).toHaveAttribute("type", "password");
  });
}
