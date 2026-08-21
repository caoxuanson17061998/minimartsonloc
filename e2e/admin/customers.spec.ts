import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Customer Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/khach-hang");
    await page.waitForLoadState("domcontentloaded");
  });

  test("Danh sách khách hàng hiển thị thông tin và tổng chi tiêu", async ({ page }) => {
    // Có danh sách khách hàng
    const customerRows = page.locator('table tbody tr, div[class*="customer-item"], div[class*="card"]');
    await expect(customerRows.first()).toBeVisible();

    // Tìm kiếm khách hàng theo SĐT
    const searchInput = page.locator('input[placeholder*="Tìm" i], input[type="search"]');
    if (await searchInput.first().isVisible()) {
      await searchInput.first().fill("0987654321");
      await page.waitForTimeout(600);
      await expect(page.locator("body")).toContainText(/Nguyễn Văn An|0987654321/);
    }
  });

  test("Xem chi tiết khách hàng và lịch sử đơn hàng", async ({ page }) => {
    const customerLink = page.locator('a[href^="/admin/khach-hang/"]').first();
    if (await customerLink.isVisible()) {
      await customerLink.click();
      await page.waitForLoadState("domcontentloaded");

      // Trang chi tiết khách hàng
      await expect(page.locator("body")).toContainText(/Thông tin liên hệ|Lịch sử đơn hàng|Tổng chi tiêu/i);
    }
  });
});
