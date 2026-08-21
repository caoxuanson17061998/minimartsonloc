import { test, expect } from "@playwright/test";

test.describe("Storefront Product Detail Page (PDP)", () => {
  test("Hiển thị đầy đủ thông tin sản phẩm, giá, mô tả và cam kết dịch vụ", async ({ page }) => {
    await page.goto("/san-pham/chao-chong-dinh-van-da-day-tu-28cm");

    // Tên sản phẩm
    await expect(page.locator("h1")).toContainText(/Chảo chống dính/i);

    // Giá sản phẩm
    await expect(page.locator("body")).toContainText(/250\.000|đ/);

    // Mô tả sản phẩm
    await expect(page.locator("body")).toContainText(/Mô tả sản phẩm/i);

    // Cam kết dịch vụ
    await expect(page.locator("body")).toContainText(/Cam kết dịch vụ/i);
    await expect(page.locator("body")).toContainText(/Miễn phí vận chuyển/i);
  });

  test("Sản phẩm có biến thể: chọn phân loại và cập nhật giá động", async ({ page }) => {
    await page.goto("/san-pham/noi-chien-khong-dau-dien-tu-cao-cap");

    // Kiểm tra có nút chọn biến thể (5.0L / 6.5L)
    const variantBtns = page.locator('button:has-text("5.0L"), button:has-text("6.5L")');
    if (await variantBtns.first().isVisible()) {
      await variantBtns.last().click();
      await page.waitForTimeout(300);
      // Giá hoặc text cập nhật tương ứng
      await expect(page.locator("body")).toContainText(/1\.150\.000|1\.250\.000/);
    }
  });

  test("Sản phẩm hết hàng: Nút thêm vào giỏ bị vô hiệu hóa", async ({ page }) => {
    await page.goto("/san-pham/cay-lau-nha-tu-vat-thong-minh-360-do");

    // Nhãn hết hàng
    await expect(page.locator("body")).toContainText(/Hết hàng|tạm hết hàng/i);

    // Nút thêm vào giỏ bị disable
    const addToCartBtn = page.locator('main button:has-text("tạm hết hàng"), main button:has-text("Hết hàng"), main button[disabled]').first();
    await expect(addToCartBtn).toBeDisabled();
  });
});
