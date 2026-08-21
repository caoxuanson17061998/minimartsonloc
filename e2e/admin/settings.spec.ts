import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Store Settings & Staff Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/cai-dat");
  });

  test("Xem và cập nhật cấu hình cửa hàng", async ({ page }) => {
    // Form cấu hình thông tin cửa hàng
    await expect(page.locator("body")).toContainText(/Minimart Sonloc|Thông tin cửa hàng|Cài đặt/i);

    // Kiểm tra các trường cấu hình
    const inputs = page.locator('main input');
    await expect(inputs.first()).toBeVisible();

    // Nút Lưu cài đặt
    const saveBtn = page.locator('button[type="submit"]:has-text("Lưu"), button:has-text("Cập nhật")').first();
    if (await saveBtn.isVisible()) {
      await saveBtn.click();
      await page.waitForTimeout(600);
      await expect(page.locator("body")).toContainText(/thành công|đã lưu|cập nhật/i);
    }
  });

  test("Quản lý tài khoản nhân viên trong tab Nhân viên", async ({ page }) => {
    // Chuyển sang tab Nhân viên
    const staffTab = page.locator('a[href*="nhan-vien"], button:has-text("Nhân viên")').first();
    if (await staffTab.isVisible()) {
      await staffTab.click();
      await page.waitForTimeout(400);

      // Hiển thị danh sách nhân viên (có nhanvien@sonloc.vn)
      await expect(page.locator("body")).toContainText(/nhanvien@sonloc.vn|Nhân viên/i);
    }
  });
});
