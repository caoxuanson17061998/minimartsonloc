import { test, expect } from "@playwright/test";
import { clearCart } from "../helpers/cart";

test.describe("Storefront Shopping Cart", () => {
  test("Giỏ hàng rỗng hiển thị thông báo và nút mua sắm", async ({ page }) => {
    await page.goto("/");
    await clearCart(page);

    await page.goto("/gio-hang");
    await page.waitForTimeout(300);

    // Thông báo giỏ hàng trống
    await expect(page.locator("body")).toContainText(/trống|chưa có sản phẩm/i);

    // Nút Bắt đầu mua sắm
    const shopBtn = page.locator('main a[href^="/san-pham"], a[href^="/san-pham"], a[href="/"]');
    await expect(shopBtn.first()).toBeVisible();
  });

  test("Thêm sản phẩm và quản lý số lượng trong giỏ hàng", async ({ page }) => {
    // 1. Thêm 1 sản phẩm từ PDP
    await page.goto("/san-pham/chao-chong-dinh-van-da-day-tu-28cm");
    const addToCartBtn = page.locator('button:has-text("Thêm vào giỏ"), button:has-text("Thêm vào giỏ hàng")').first();
    await expect(addToCartBtn).toBeVisible();
    await addToCartBtn.click();
    await page.waitForTimeout(600);

    // 2. Vào giỏ hàng
    await page.goto("/gio-hang");

    // Kiểm tra có tên sản phẩm trong giỏ
    await expect(page.locator("body")).toContainText(/Chảo chống dính/i);

    // 3. Tăng số lượng sản phẩm
    const plusBtn = page.locator('button:has-text("+"), button[aria-label*="tăng" i]').first();
    if (await plusBtn.isVisible()) {
      await plusBtn.click();
      await page.waitForTimeout(300);
    }

    // 4. Nút tiến hành thanh toán / đặt hàng
    const checkoutBtn = page.locator('a[href="/thanh-toan"], a:has-text("Thanh toán"), a:has-text("Đặt hàng")');
    await expect(checkoutBtn.first()).toBeVisible();
    const checkoutHref = await checkoutBtn.first().getAttribute("href");
    if (checkoutHref) {
      await page.goto(checkoutHref);
    } else {
      await checkoutBtn.first().click();
    }
    await expect(page).toHaveURL(/\/thanh-toan/);
  });
});
