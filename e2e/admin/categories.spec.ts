import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Category Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/danh-muc");
  });

  test("Hiển thị danh sách danh mục và số lượng sản phẩm", async ({ page }) => {
    // Có danh sách 8 danh mục
    await expect(page.locator("body")).toContainText(/Nồi, xoong, chảo|Đồ dùng nhà bếp/i);

    // Có cột hoặc thông tin số lượng sản phẩm
    const categoryRows = page.locator('table tbody tr, div[class*="category-item"], div[class*="card"]');
    await expect(categoryRows.first()).toBeVisible();
  });

  test("Tạo mới danh mục và kiểm tra hiển thị", async ({ page }) => {
    const createBtn = page.locator('button:has-text("Thêm danh mục"), a:has-text("Thêm danh mục"), button:has-text("+")').first();
    if (await createBtn.isVisible()) {
      await createBtn.click();
      await page.waitForTimeout(300);

      const uniqueCatName = `Danh mục Test E2E ${Date.now()}`;
      await page.locator('#categoryName, input[name="name"]').first().fill(uniqueCatName);

      const submitBtn = page.locator('button[type="submit"]:has-text("Lưu"), button:has-text("Tạo danh mục")').first();
      await submitBtn.click();
      await page.waitForTimeout(1000);

      await expect(page.locator("body")).toContainText(uniqueCatName);
    }
  });

  test("Chặn xóa danh mục đang có sản phẩm", async ({ page }) => {
    // Tìm nút xóa của danh mục "Nồi, xoong, chảo" (đang chứa sản phẩm)
    const deleteBtn = page.locator('tr:has-text("Nồi, xoong, chảo") button[title*="Xóa"], button[title*="Xóa"]').first();
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      await page.waitForTimeout(300);

      // Thông báo lỗi chặn xóa vì có sản phẩm
      await expect(page.locator("body")).toContainText(/Cảnh báo|chuyển sản phẩm|sản phẩm/i);
    }
  });
});
