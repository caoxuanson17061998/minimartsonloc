import { test, expect } from "@playwright/test";
import { loginAsOwner, loginAsStaff } from "../helpers/auth";

test.describe("Admin Auth & Role-Based Access Control (RBAC)", () => {
  test("Chưa đăng nhập truy cập /admin bị chuyển hướng về /login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("Đăng nhập sai mật khẩu hiển thị thông báo lỗi", async ({ page }) => {
    await page.goto("/login");
    await page.locator('form input[name="email"]').fill("admin@sonloc.vn");
    await page.locator('form input[name="password"]').fill("WrongPassword@999");
    await page.locator('form button[type="submit"]').click();

    await expect(page.locator("body")).toContainText(/không chính xác|không đúng|sai|thất bại|lỗi/i);
  });

  test("Đăng nhập thành công với tài khoản OWNER", async ({ page }) => {
    await loginAsOwner(page);
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("body")).toContainText(/Tổng quan|Dashboard|Minimart Sonloc|Doanh thu/i);
  });

  test("Đăng nhập với tài khoản STAFF và kiểm tra chặn quyền Báo cáo / Cài đặt", async ({ page }) => {
    await loginAsStaff(page);
    await expect(page).toHaveURL(/\/admin/);

    // STAFF truy cập trực tiếp /admin/cai-dat/nhan-vien bị chặn
    await page.goto("/admin/cai-dat/nhan-vien");
    await page.waitForTimeout(500);
    const currentUrl = page.url();
    const isRestricted = !currentUrl.includes("/admin/cai-dat/nhan-vien") || 
                         (await page.locator("body").textContent())?.includes("quyền") ||
                         (await page.locator("body").textContent())?.includes("403") ||
                         (await page.locator("body").textContent())?.includes("không có quyền");
    expect(isRestricted).toBeTruthy();
  });
});
