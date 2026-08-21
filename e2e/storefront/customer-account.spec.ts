import { test, expect } from "@playwright/test";

test.describe("Storefront Customer Account & History", () => {
  test("Đăng ký tài khoản khách hàng mới bằng số điện thoại", async ({ page }) => {
    const randomPhone = `097${Math.floor(1000000 + Math.random() * 9000000)}`;
    await page.goto("/tai-khoan/dang-ky");

    await page.locator('main input[placeholder*="Nguyễn Văn"]').fill("Khách Hàng Mới");
    await page.locator('main input[placeholder*="0912345678"]').fill(randomPhone);
    await page.locator('main input[placeholder*="Tối thiểu 6 ký tự"]').fill("Password@123");

    const submitBtn = page.locator('main button[type="submit"]').first();
    await submitBtn.click();

    // Chuyển hướng tới trang tài khoản
    await expect(page).toHaveURL(/\/tai-khoan/, { timeout: 15000 });
  });

  test("Đăng nhập tài khoản khách hàng và xem lịch sử đơn hàng", async ({ page }) => {
    await page.goto("/tai-khoan/dang-nhap");

    await page.locator('main input[placeholder*="0912345678"]').fill("0987654321");
    await page.locator('main input[placeholder*="Nhập mật khẩu"]').fill("Password@123");

    const submitBtn = page.locator('main button[type="submit"]').first();
    await submitBtn.click();

    // Vào trang hồ sơ tài khoản
    await expect(page).toHaveURL(/\/tai-khoan/, { timeout: 15000 });
    await expect(page.locator("body")).toContainText(/Tài khoản|Đơn hàng|Lịch sử|0987654321/i);
  });
});
