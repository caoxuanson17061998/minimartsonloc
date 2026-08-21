import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Product Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/san-pham");
  });

  test("Hiển thị danh sách sản phẩm với tìm kiếm và bộ lọc", async ({ page }) => {
    // Có bảng hoặc danh sách sản phẩm
    const productRows = page.locator('table tbody tr, div[class*="card"]:has(img)');
    await expect(productRows.first()).toBeVisible();

    // Ô tìm kiếm sản phẩm
    const searchInput = page.locator('input[placeholder*="Tìm" i], input[type="search"]');
    if (await searchInput.first().isVisible()) {
      await searchInput.first().fill("chảo");
      await page.waitForTimeout(600);
      await expect(page.locator("body")).toContainText(/chảo/i);
    }
  });

  test("Thêm mới sản phẩm đơn giản (không biến thể)", async ({ page }) => {
    await page.goto("/admin/san-pham/tao-moi");

    const uniqueName = `Bát sứ trắng hoa sen E2E ${Date.now()}`;
    await page.locator('#productName, input[name="name"]').first().fill(uniqueName);
    
    // Chọn danh mục
    const catSelect = page.locator('#productCategory, select[name="categoryId"]').first();
    if (await catSelect.isVisible()) {
      await catSelect.selectOption({ index: 1 });
    }

    // Giá và tồn kho
    const priceInput = page.locator('#productPrice, input[name="price"]').first();
    if (await priceInput.isVisible()) {
      await priceInput.fill("85000");
    }
    const stockInput = page.locator('#productStock, input[name="stockQty"]').first();
    if (await stockInput.isVisible()) {
      await stockInput.fill("25");
    }

    // Bấm Lưu
    const saveBtn = page.locator('button[type="submit"]:has-text("Lưu"), button[type="submit"]:has-text("Thêm")').first();
    await saveBtn.click();

    // Chờ điều hướng về danh sách
    await expect(page).toHaveURL(/\/admin\/san-pham/, { timeout: 15000 });
    await expect(page.locator("body")).toContainText(uniqueName);
  });
});
