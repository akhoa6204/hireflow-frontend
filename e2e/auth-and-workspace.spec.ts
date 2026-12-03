import { expect, test } from "@playwright/test";

test("wrong password reports an error and a private route redirects to login", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill("admin@hireflow.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("incorrect-password");
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page.getByRole("alert")).toContainText("Invalid credentials");
  await expect(page).toHaveURL(/\/login$/);
});

for (const key of ["admin", "lead1", "lead2", ...Array.from({ length: 10 }, (_, index) => "recruiter" + (index + 1))]) {
  test(`${key} can log in and receives role-specific navigation`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(`${key}@hireflow.test`);
    await page.getByLabel("Mật khẩu", { exact: true }).fill("12345");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
    await expect(nav.getByRole("link", { name: "Tổng quan" })).toBeVisible();
    const breadcrumbs = page.getByRole("navigation", { name: "Đường dẫn trang" });
    const currentCrumb = breadcrumbs.locator('[aria-current="page"]');
    const main = page.getByRole("main");

    async function checkDetail(section: string, hrefPrefix: string, fallback: string) {
      await nav.getByRole("link", { name: section, exact: true }).click();
      await main.locator(`a[href^="${hrefPrefix}/"]`).first().click();
      await expect(currentCrumb).not.toHaveText(fallback);
      await expect(currentCrumb).toHaveText(await main.getByRole("heading", { level: 1 }).innerText());
      await breadcrumbs.getByRole("link", { name: section, exact: true }).click();
      await expect(currentCrumb).toHaveText(section);
    }

    if (key === "admin") {
      await expect(page.getByText("Tổng tài khoản", { exact: true })).toBeVisible();
      await page.screenshot({ path: info.outputPath("admin-dashboard.png"), fullPage: true });
      await page.getByRole("button", { name: "Thu gọn thanh bên" }).click();
      await expect(nav.getByRole("link", { name: "Tài khoản" })).toHaveAttribute("title", "Tài khoản");
      await page.getByRole("button", { name: "Mở rộng thanh bên" }).click();
      await expect(nav.getByRole("link", { name: "Tài khoản" })).not.toHaveAttribute("title", "Tài khoản");
      await page.setViewportSize({ width: 375, height: 812 });
      await expect(nav).toBeHidden();
      await page.getByRole("button", { name: "Điều hướng", exact: true }).click();
      await expect(nav).toBeVisible();
      await page.setViewportSize({ width: 1440, height: 900 });

      await expect(nav.getByRole("link", { name: "Tài khoản" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Ứng viên" })).toHaveCount(0);
      await nav.getByRole("link", { name: "Vị trí tuyển dụng", exact: true }).click();
      await page.getByLabel("Tìm theo mã hoặc tên Job").fill("HF-DEMO-001");
      await expect(page.getByRole("cell", { name: "Backend Developer", exact: true })).toBeVisible();
      await expect(page.getByRole("cell", { name: "Frontend Developer", exact: true })).toHaveCount(0);
      await page.reload();
      await expect(page.getByRole("heading", { name: "Vị trí tuyển dụng", exact: true })).toBeVisible();
      await checkDetail("Vị trí tuyển dụng", "/jobs", "Chi tiết công việc");
      await checkDetail("Tài khoản", "/users", "Chi tiết tài khoản");
      await checkDetail("Nhóm tuyển dụng", "/groups", "Chi tiết nhóm");
    } else {
      await expect(nav.getByRole("link", { name: "Tài khoản" })).toHaveCount(0);
      await expect(nav.getByRole("link", { name: "Ứng viên" })).toBeVisible();
      if (key.startsWith("lead")) await expect(nav.getByRole("link", { name: "Nhóm của tôi" })).toBeVisible();
      else await expect(nav.getByRole("link", { name: "Nhóm của tôi" })).toHaveCount(0);
      if (key === "lead1" || key === "recruiter1") {
        await expect(page.getByText(key === "lead1" ? "Chỉ tiêu được giao" : "Hồ sơ phụ trách", { exact: true })).toBeVisible();
        await expect(page.getByRole("heading", { name: "Phỏng vấn sắp tới" })).toBeVisible();
        await page.screenshot({ path: info.outputPath(key === "lead1" ? "lead-dashboard.png" : "recruiter-dashboard.png"), fullPage: true });
      }
      if (key === "lead1") {
        await checkDetail("Nhóm của tôi", "/users", "Chi tiết tài khoản");
      }
      if (key === "recruiter1") {
        await checkDetail("Biểu mẫu ứng tuyển", "/forms", "Chi tiết biểu mẫu");
        await breadcrumbs.getByRole("link", { name: "Không gian làm việc", exact: true }).click();
        await page.getByRole("link", { name: /^Sàng lọc/ }).click();
        await expect(page).toHaveURL(/stage=SCREENING&mine=true$/);
        await expect(page.getByRole("button", { name: "Sàng lọc", exact: true })).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByRole("checkbox", { name: "Chỉ hồ sơ của tôi" })).toBeChecked();
        await nav.getByRole("link", { name: "Ứng viên" }).click();
        await expect(page.getByRole("navigation", { name: "Phân trang" })).toBeVisible();
        await page.screenshot({ path: info.outputPath("candidates-desktop.png") });
        await page.setViewportSize({ width: 390, height: 844 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
        await page.screenshot({ path: info.outputPath("candidates-mobile.png") });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Trang 2", exact: true }).click();
        await expect(page.getByRole("button", { name: "Trang 2", exact: true })).toHaveAttribute("aria-current", "page");
        await page.getByLabel("Tìm theo tên hoặc email").fill("nonexistent-candidate");
        await expect(page.getByText("Chưa có dữ liệu.", { exact: true })).toBeVisible();
        await nav.getByRole("link", { name: "Hộp thư", exact: true }).click();
        await page.getByText("Mẫu email", { exact: true }).click();
        const groupTemplate = page.getByRole("row").filter({ has: page.getByRole("cell", { name: "Nhóm", exact: true }) }).first();
        const originalSubject = await groupTemplate.getByRole("cell").nth(2).innerText();
        await expect(groupTemplate.getByRole("button", { name: "Chỉnh sửa" })).toHaveCount(0);
        await groupTemplate.getByRole("button", { name: "Sao chép" }).click();
        await expect(page.getByRole("heading", { name: "Sao chép mẫu email cá nhân" })).toBeVisible();
        await expect(page.getByLabel("Subject", { exact: true })).toHaveValue(originalSubject);
        await expect(page.getByRole("combobox", { name: "Phạm vi", exact: true })).toHaveValue("PERSONAL");
        await page.getByRole("button", { name: "Hủy", exact: true }).click();
        await expect(page.getByLabel("Subject", { exact: true })).toHaveValue("");
      }
      if (key === "recruiter6") {
        await nav.getByRole("link", { name: "Ứng viên" }).click();
        await page.getByLabel("Tìm theo tên hoặc email").fill("candidate1@hireflow.test");
        const candidateRow = page.getByRole("row").filter({ has: page.getByRole("link", { name: "Nguyễn Minh Quang", exact: true }) });
        await candidateRow.getByRole("cell").nth(1).click();
        await expect(breadcrumbs.locator('[aria-current="page"]')).toHaveText("Nguyễn Minh Quang");
        await breadcrumbs.getByRole("link", { name: "Ứng viên" }).click();
        await expect(page.getByLabel("Tìm theo tên hoặc email")).toHaveValue("candidate1@hireflow.test");
        await candidateRow.getByRole("link", { name: "Nguyễn Minh Quang", exact: true }).press("Enter");
        await expect(page.getByRole("heading", { name: "CV & hồ sơ" })).toBeVisible();
        const emailTemplate = page.getByRole("combobox", { name: "Mẫu email", exact: true });
        await emailTemplate.selectOption({ label: "Xác nhận đã nhận hồ sơ" });
        await page.getByRole("button", { name: "Điền mẫu", exact: true }).click();
        const preview = page.getByRole("region", { name: "Bản xem trước email" });
        await expect(preview).toContainText("Chào Nguyễn Minh Quang");
        await expect(preview.locator("img")).toBeVisible();

        const pdf = page.waitForResponse(response => response.url().includes("/documents/") &&
          response.url().includes("preview=true") && response.status() === 200);
        await page.getByRole("button", { name: "Xem PDF" }).click();
        await pdf;
        await expect(page.getByRole("dialog", { name: /CV-demo-1-v1\.pdf/ })).toBeVisible();
        await expect(page.locator("iframe[title='CV-demo-1-v1.pdf']")).toHaveAttribute("src", /^blob:/);
        await page.getByRole("button", { name: "Đóng", exact: true }).click();
        const download = page.waitForEvent("download");
        await page.getByRole("row", { name: /CV-demo-1-v2\.docx/ }).getByRole("button", { name: "Tải CV" }).click();
        expect((await download).suggestedFilename()).toBe("CV-demo-1-v2.docx");
      }
    }
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
}
