import { test, expect } from "@playwright/test";

test.describe("Storefront Checkout SePay Flow", () => {
  test("Đặt hàng online qua SePay và chuyển tới màn hình VietQR", async ({ page }) => {
    // Thêm sản phẩm vào giỏ
    await page.goto("/san-pham/chao-chong-dinh-van-da-day-tu-28cm");
    const addToCartBtn = page.locator('button:has-text("Thêm vào giỏ"), button:has-text("Thêm vào giỏ hàng")').first();
    await addToCartBtn.click();
    await page.waitForTimeout(500);

    await page.goto("/thanh-toan");

    // Điền thông tin giao hàng
    await page.locator('#recipientName, input[name="recipientName"]').first().fill("Trần Thị SePay");
    await page.locator('#phone, input[name="phone"]').first().fill("0912345678");
    await page.locator('#address, textarea[name="address"]').first().fill("789 Đường Nguyễn Huệ, Quận 1, TP. HCM");

    // Chọn SePay (Chuyển khoản VietQR)
    const sepayOption = page.locator('input[value="SEPAY"], label:has-text("SePay"), label:has-text("Chuyển khoản"), label:has-text("VietQR")').first();
    if (await sepayOption.isVisible()) {
      await sepayOption.click();
    }

    // Bấm đặt hàng
    const submitBtn = page.locator('button[type="submit"]:has-text("Đặt hàng"), button:has-text("Thanh toán"), button:has-text("Hoàn tất")').first();
    await submitBtn.click();

    // Chờ chuyển hướng tới trang chờ thanh toán VietQR
    await expect(page).toHaveURL(/\/thanh-toan\/cho-thanh-toan/, { timeout: 15000 });

    // Hiển thị mã QR và thông tin chuyển khoản
    await expect(page.locator("body")).toContainText(/Chuyển khoản|VietQR|Nội dung chuyển khoản|Quét mã/i);
  });
});
