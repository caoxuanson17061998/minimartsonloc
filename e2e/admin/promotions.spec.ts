import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Promotion Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/khuyen-mai");
    await page.waitForLoadState("domcontentloaded");
  });

  test("Hiển thị danh sách chương trình khuyến mãi và mã coupon", async ({ page }) => {
    // Có chương trình SONLOC50 từ seed data
    await expect(page.locator("body")).toContainText(/SONLOC50|Voucher/i);

    // Có trạng thái khuyến mãi (Đang chạy / Sắp diễn ra / Đã kết thúc)
    await expect(page.locator("body")).toContainText(/Đang chạy|Sắp diễn ra|Đã kết thúc/i);
  });

  test("Tạo mới chương trình khuyến mãi coupon", async ({ page }) => {
    const createBtn = page.locator('a[href*="tao-moi"], button:has-text("Thêm khuyến mãi"), button:has-text("+")');
    if (await createBtn.first().isVisible()) {
      await createBtn.first().click();
      await page.waitForLoadState("domcontentloaded");

      const uniqueCode = `KM${Math.floor(1000 + Math.random() * 9000)}`;
      await page.fill('input[name="name"]', `Khuyến mãi hè ${uniqueCode}`);
      
      const couponInput = page.locator('input[name="couponCode"]');
      if (await couponInput.isVisible()) {
        await couponInput.fill(uniqueCode);
      }

      await page.fill('input[name="discountValue"]', "20000");

      const saveBtn = page.locator('button[type="submit"]:has-text("Lưu"), button:has-text("Tạo khuyến mãi")');
      if (await saveBtn.isVisible()) {
        await saveBtn.click();
        await page.waitForTimeout(1000);
        await expect(page.locator("body")).toContainText(uniqueCode);
      }
    }
  });
});
