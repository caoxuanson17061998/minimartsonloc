import { test, expect } from "@playwright/test";

test.describe("Storefront Error 404 Page", () => {
  test("Truy cập trang không tồn tại hiển thị 404 thân thiện và nút về trang chủ", async ({ page }) => {
    await page.goto("/duong-dan-khong-ton-tai-12345");

    // Kiểm tra thông điệp 404
    await expect(page.locator("body")).toContainText(/404|Không tìm thấy|trang này không tồn tại/i);

    // Có link quay về trang chủ
    const homeLink = page.locator('main a[href="/"], a[href="/"]').first();
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await expect(page).toHaveURL(/localhost:3000\/?$/);
  });
});
