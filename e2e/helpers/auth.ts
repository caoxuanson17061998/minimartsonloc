import { Page, expect } from "@playwright/test";

/**
 * Đăng nhập với quyền OWNER
 */
export async function loginAsOwner(page: Page) {
  await page.goto("/login");
  await page.locator('form input[type="email"], form input[name="email"]').first().fill("admin@sonloc.vn");
  await page.locator('form input[type="password"]').first().fill("Password@123");
  await page.locator('form button[type="submit"]').first().click();
  // Chờ điều hướng tới trang admin
  await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
}

/**
 * Đăng nhập với quyền STAFF
 */
export async function loginAsStaff(page: Page) {
  await page.goto("/login");
  await page.locator('form input[type="email"], form input[name="email"]').first().fill("nhanvien@sonloc.vn");
  await page.locator('form input[type="password"]').first().fill("Password@123");
  await page.locator('form button[type="submit"]').first().click();
  // Chờ điều hướng tới trang admin
  await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
}

/**
 * Đăng nhập với tài khoản Khách hàng
 */
export async function loginAsCustomer(page: Page, phone = "0987654321", password = "Password@123") {
  await page.goto("/tai-khoan/dang-nhap");
  await page.locator('form input[type="tel"], form input[type="text"]').first().fill(phone);
  await page.locator('form input[type="password"]').first().fill(password);
  await page.locator('form button[type="submit"]').first().click();
  await expect(page).toHaveURL(/\/tai-khoan/, { timeout: 15000 });
}
