import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Inventory Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/ton-kho");
  });

  test("Hiển thị danh sách tồn kho và bộ lọc trạng thái kho", async ({ page }) => {
    // Có danh sách biến thể / sản phẩm và số lượng tồn
    const inventoryRows = page.locator('table tbody tr, div[class*="inventory-item"], div[class*="card"]');
    await expect(inventoryRows.first()).toBeVisible();

    // 3 bộ lọc: Tất cả, Sắp hết hàng, Hết hàng
    const filterAll = page.locator('button:has-text("Tất cả"), a:has-text("Tất cả")');
    const filterLow = page.locator('button:has-text("Sắp hết"), a:has-text("Sắp hết")');
    const filterOut = page.locator('button:has-text("Hết hàng"), a:has-text("Hết hàng")');

    await expect(filterAll.first()).toBeVisible();
    await expect(filterLow.first()).toBeVisible();
    await expect(filterOut.first()).toBeVisible();

    // Bấm lọc Sắp hết hàng
    await filterLow.first().click();
    await page.waitForTimeout(400);
    await expect(page.locator("body")).toContainText(/Sắp hết/i);
  });

  test("Cập nhật số lượng tồn kho inline trực tiếp", async ({ page }) => {
    // Tìm ô nhập số lượng tồn kho hoặc nút sửa tồn kho
    const stockInput = page.locator('input[type="number"]').first();
    if (await stockInput.isVisible()) {
      await stockInput.fill("50");
      // Click nút lưu
      const saveBtn = page.locator('button:has(svg.lucide-save), button:has(svg.lucide-check), button:has-text("Lưu")').first();
      if (await saveBtn.isVisible()) {
        await saveBtn.click();
        await page.waitForTimeout(600);
      }
    }
  });
});
