import { test, expect } from "@playwright/test";
import { loginAsOwner, loginAsStaff } from "../helpers/auth";

test.describe("Admin Dashboard", () => {
  test("OWNER Dashboard hiển thị 4 stat cards và các widget thống kê", async ({ page }) => {
    await loginAsOwner(page);

    // 4 Stat cards
    await expect(page.locator("body")).toContainText(/Doanh thu/i);
    await expect(page.locator("body")).toContainText(/Đơn hàng/i);
    await expect(page.locator("body")).toContainText(/chờ xử lý|chờ xác nhận/i);
    await expect(page.locator("body")).toContainText(/sắp hết hàng|tồn kho/i);

    // Click "Đơn chờ xử lý" dẫn tới danh sách đơn hàng đã lọc
    const pendingOrdersCard = page.locator('a[href*="don-hang"]:has-text("chờ"), a:has-text("Chờ xác nhận")');
    if (await pendingOrdersCard.first().isVisible()) {
      await pendingOrdersCard.first().click();
      await page.waitForLoadState("domcontentloaded");
      expect(page.url()).toContain("don-hang");
    }
  });

  test("STAFF Dashboard không hiển thị chỉ số doanh thu", async ({ page }) => {
    await loginAsStaff(page);

    // Không hiển thị thẻ Doanh thu hoặc biểu đồ doanh thu
    const bodyText = await page.locator("main, div[class*='content']").textContent();
    expect(bodyText).not.toMatch(/Doanh thu thuần|Biểu đồ doanh thu/i);
  });
});
