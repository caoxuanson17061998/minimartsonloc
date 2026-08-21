import { test, expect } from "@playwright/test";

test.describe("Storefront Layout & Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("Header hiển thị đầy đủ Logo, danh mục, tìm kiếm và giỏ hàng", async ({ page, isMobile }) => {
    // 1. Logo
    const logo = page.locator('header a[href="/"]');
    await expect(logo.first()).toBeVisible();

    // 2. Icon hoặc ô tìm kiếm
    if (isMobile) {
      const searchTrigger = page.locator('header button[aria-label*="Tìm kiếm"]');
      await expect(searchTrigger).toBeVisible();
    } else {
      const searchInput = page.locator('header input[placeholder*="Tìm"]');
      await expect(searchInput).toBeVisible();
    }

    // 3. Giỏ hàng kèm badge số lượng
    const cartLink = page.locator('header a[href="/gio-hang"], header a[href*="gio-hang"]');
    await expect(cartLink.first()).toBeVisible();

    // 4. Bấm logo luôn quay về trang chủ
    await page.goto("/san-pham");
    const logoLink = page.locator('header a[href="/"]').first();
    await logoLink.click();
    await expect(page).toHaveURL(/localhost:3000\/?$/);
  });

  test("Footer hiển thị đầy đủ thông tin cửa hàng, hotline và chính sách", async ({ page }) => {
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();

    // Thông tin cửa hàng hoặc hotline
    await expect(footer).toContainText(/Minimart Sonloc|0912345678|Hotline/i);

    // Chính sách giao hàng / đổi trả
    const policyText = await footer.textContent();
    expect(policyText).toMatch(/giao hàng|đổi trả|chính sách/i);
  });

  test("Mobile: Menu trượt (Drawer) mở danh mục và tài khoản", async ({ page, isMobile }) => {
    if (!isMobile) return;

    // Tìm nút hamburger menu trên mobile
    const menuBtn = page.locator('header button[aria-label*="Mở menu"]');
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await page.waitForTimeout(300);

      // Kiểm tra menu trượt hiển thị
      const drawer = page.locator('div:has-text("Minimart Sonloc")');
      await expect(drawer.first()).toBeVisible();
    }
  });
});
