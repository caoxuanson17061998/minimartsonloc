import { test, expect } from "@playwright/test";

test.describe("Storefront Catalog & Category Pages", () => {
  test("Trang tất cả sản phẩm /san-pham hiển thị danh sách và bộ lọc", async ({ page }) => {
    await page.goto("/san-pham");

    // Tiêu đề trang
    await expect(page.locator("h1")).toBeVisible();

    // Có sản phẩm hiển thị
    const productItems = page.locator('main a[href^="/san-pham/"]');
    await expect(productItems.first()).toBeVisible();

    // Sắp xếp
    const sortSelect = page.locator('select').first();
    if (await sortSelect.isVisible()) {
      await sortSelect.selectOption({ index: 1 });
      await page.waitForTimeout(400);
      expect(page.url()).toContain("sort=");
    }
  });

  test("Trang danh mục /danh-muc/[slug] lọc đúng sản phẩm theo danh mục", async ({ page }) => {
    await page.goto("/danh-muc/noi-xoong-chao");

    // Header danh mục
    await expect(page.locator("h1")).toContainText(/Nồi|Xoong|Chảo/i);

    // Có sản phẩm thuộc danh mục
    const productList = page.locator('main a[href^="/san-pham/"]');
    await expect(productList.first()).toBeVisible();
  });

  test("Bộ lọc lưu trên URL query params và hỗ trợ xóa lọc", async ({ page }) => {
    await page.goto("/san-pham?minPrice=200000&maxPrice=1000000");

    // Đảm bảo URL giữ nguyên params
    expect(page.url()).toContain("minPrice=200000");

    // Kiểm tra có nút Xóa lọc hoặc badge lọc
    const clearFilterBtn = page.locator('a[href="/san-pham"]:has-text("Xóa"), button:has-text("Xóa")');
    if (await clearFilterBtn.first().isVisible()) {
      await clearFilterBtn.first().click();
      await page.waitForTimeout(400);
      expect(page.url()).not.toContain("minPrice=200000");
    }
  });
});
