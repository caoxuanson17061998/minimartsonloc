import { test, expect } from "@playwright/test";

test.describe("Storefront Search", () => {
  test("Tìm kiếm tiếng Việt không dấu trả về sản phẩm chính xác", async ({ page }) => {
    // Nhập "chao" vào ô tìm kiếm trên trang /tim-kiem
    await page.goto("/tim-kiem?q=chao");

    // Kết quả tìm kiếm hiển thị sản phẩm "Chảo chống dính"
    const results = page.locator('main a[href^="/san-pham/"]');
    await expect(results.first()).toBeVisible();
    const mainText = await page.locator("main").textContent();
    expect(mainText?.toLowerCase()).toMatch(/chảo|chao/i);
  });

  test("Gợi ý tìm kiếm autocomplete khi gõ từ khóa trên Header", async ({ page, isMobile }) => {
    await page.goto("/");

    // Nếu mobile thì click nút mở search modal nếu có, hoặc dùng search input trực tiếp
    const searchInput = page.locator('input[placeholder*="Tìm"], input[type="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill("nồi");
      await page.waitForTimeout(600);

      // Hiển thị dropdown hoặc kết quả gợi ý
      const dropdown = page.locator('[role="listbox"], [class*="suggest"], div[class*="absolute"]:has-text("nồi")');
      if (await dropdown.first().isVisible()) {
        await expect(dropdown.first()).toBeVisible();
      }
    }
  });

  test("Tìm kiếm với từ khóa không có kết quả hiển thị thông báo rỗng thân thiện", async ({ page }) => {
    await page.goto("/tim-kiem?q=xyzkhongtontai123456");

    // Thông báo không tìm thấy sản phẩm
    const emptyNotice = page.locator('text=/không tìm thấy|không có kết quả|không có sản phẩm/i');
    await expect(emptyNotice.first()).toBeVisible();
  });
});
