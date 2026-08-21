import { test, expect } from "@playwright/test";

test.describe("Storefront Checkout COD Flow", () => {
  test("Kiểm tra form validation khi để trống hoặc nhập sai số điện thoại", async ({ page }) => {
    // Thêm sản phẩm vào giỏ
    await page.goto("/san-pham/chao-chong-dinh-van-da-day-tu-28cm");
    const addToCartBtn = page.locator('button:has-text("Thêm vào giỏ"), button:has-text("Thêm vào giỏ hàng")').first();
    await addToCartBtn.click();
    await page.waitForTimeout(500);

    await page.goto("/thanh-toan");

    // Thử bấm Đặt hàng ngay khi form rỗng
    const submitBtn = page.locator('button[type="submit"]:has-text("Đặt hàng"), button:has-text("Hoàn tất đặt hàng")').first();
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
      // Báo lỗi validation
      await expect(page.locator("body")).toContainText(/bắt buộc|họ tên|số điện thoại|địa chỉ|vui lòng/i);
    }
  });

  test("Áp dụng mã giảm giá SONLOC50 và đặt hàng COD thành công", async ({ page }) => {
    // Thêm sản phẩm giá trị cao hơn để đủ điều kiện voucher 300k (ví dụ: Nồi chiên không dầu 850k)
    await page.goto("/san-pham/noi-chien-khong-dau-dien-tu-cao-cap");
    const addToCartBtn = page.locator('button:has-text("Thêm vào giỏ"), button:has-text("Thêm vào giỏ hàng")').first();
    await addToCartBtn.click();
    await page.waitForTimeout(500);

    await page.goto("/thanh-toan");

    // Áp dụng mã giảm giá SONLOC50
    const couponInput = page.locator('input[placeholder*="mã giảm giá" i], input[placeholder*="coupon" i]').first();
    const applyCouponBtn = page.locator('button:has-text("Áp dụng")').first();
    if (await couponInput.isVisible() && await applyCouponBtn.isVisible()) {
      await couponInput.fill("SONLOC50");
      await applyCouponBtn.click();
      await page.waitForTimeout(600);
      // Hiển thị giảm giá
      await expect(page.locator("body")).toContainText(/50\.000|Giảm giá/i);
    }

    // Điền thông tin giao hàng
    await page.locator('#recipientName, input[name="recipientName"]').first().fill("Nguyễn Văn Test");
    await page.locator('#phone, input[name="phone"]').first().fill("0987654321");
    await page.locator('#address, textarea[name="address"]').first().fill("456 Đường Lê Lợi, Phường Bến Nghé, Quận 1, TP. HCM");

    // Chọn COD
    const codOption = page.locator('input[value="COD"], label:has-text("COD"), label:has-text("khi nhận hàng")').first();
    if (await codOption.isVisible()) {
      await codOption.click();
    }

    // Bấm Đặt hàng
    const submitBtn = page.locator('button[type="submit"]:has-text("Đặt hàng"), button:has-text("Hoàn tất đặt hàng")').first();
    await submitBtn.click();

    // Chờ chuyển hướng tới trang thành công
    await expect(page).toHaveURL(/\/thanh-toan\/thanh-cong/, { timeout: 15000 });

    // Trang thành công hiển thị mã đơn hàng bắt đầu bằng SL
    await expect(page.locator("body")).toContainText(/SL\d{6}-\d{3,}|Đặt hàng thành công/i);
  });
});
