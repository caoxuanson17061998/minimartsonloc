import { test, expect } from "@playwright/test";

test.describe("Storefront Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Trang chủ hiển thị các khu vực sản phẩm và danh mục", async ({ page }) => {
    // 1. Chờ sản phẩm hiển thị trên trang chủ
    const productCards = page.locator('main a[href^="/san-pham/"]');
    await expect(productCards.first()).toBeVisible();

    // 2. Kiểm tra danh mục
    const categoryLinks = page.locator('main a[href^="/danh-muc/"]');
    await expect(categoryLinks.first()).toBeVisible();

    // 3. CTA Xem tất cả sản phẩm trong main
    const viewAllCta = page.locator('main a[href="/san-pham"]').first();
    await expect(viewAllCta).toBeVisible();
    const ctaHref = await viewAllCta.getAttribute("href");
    if (ctaHref) {
      await page.goto(ctaHref);
      await expect(page).toHaveURL(/\/san-pham/);
    }
  });

  test("ProductCard hiển thị đúng định dạng tiền tệ và thông tin", async ({ page }) => {
    // Thẻ sản phẩm có link
    const firstProduct = page.locator('main a[href^="/san-pham/"]').first();
    await expect(firstProduct).toBeVisible();

    // Kiểm tra định dạng tiền có chữ đ
    const priceElements = page.locator('text=/\\d{1,3}(\\.\\d{3})*đ/');
    await expect(priceElements.first()).toBeVisible();

    // Bấm vào sản phẩm chuyển hướng tới trang chi tiết PDP
    const productUrl = await firstProduct.getAttribute("href");
    if (productUrl) {
      await page.goto(productUrl);
      await expect(page).toHaveURL(new RegExp(productUrl));
    }
  });

  test("Bấm vào danh mục trên trang chủ dẫn tới trang danh mục", async ({ page }) => {
    const categoryLink = page.locator('main a[href^="/danh-muc/"]').first();
    await expect(categoryLink).toBeVisible();
    const categoryHref = await categoryLink.getAttribute("href");

    if (categoryHref) {
      await page.goto(categoryHref);
      await expect(page).toHaveURL(new RegExp(categoryHref));
    }
  });
});
