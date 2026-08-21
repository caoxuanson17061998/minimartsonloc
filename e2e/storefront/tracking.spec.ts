import { test, expect } from "@playwright/test";

test.describe("Storefront Guest Order Tracking", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tra-cuu-don-hang");
  });

  test("Tra cứu đơn hàng sai mã hoặc SĐT hiển thị thông báo lỗi chung", async ({ page }) => {
    await page.locator('form input[name="orderCode"], form input[placeholder*="SL" i]').first().fill("SL999999-999");
    await page.locator('form input[name="phone"], form input[type="tel"]').first().fill("0900000000");

    const submitBtn = page.locator('form button[type="submit"]').first();
    await submitBtn.click();
    await page.waitForTimeout(600);

    // Báo không tìm thấy
    await expect(page.locator("body")).toContainText(/Không tìm thấy đơn hàng/i);
  });

  test("Tra cứu đơn hàng hợp lệ hiển thị thông tin và Stepper 4 bước", async ({ page }) => {
    // Sử dụng đơn hàng mẫu từ seed data
    await page.locator('form input[name="orderCode"], form input[placeholder*="SL" i]').first().fill("SL260819-001");
    await page.locator('form input[name="phone"], form input[type="tel"]').first().fill("0987654321");

    const submitBtn = page.locator('form button[type="submit"]').first();
    await submitBtn.click();
    await page.waitForTimeout(600);

    // Hiển thị chi tiết đơn hàng
    await expect(page.locator("body")).toContainText(/SL260819-001/);
    await expect(page.locator("body")).toContainText(/Chờ xác nhận|Đã xác nhận|Đang giao|Đã giao/i);
  });
});
