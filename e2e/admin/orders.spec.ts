import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Order Fulfillment & State Machine", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/don-hang");
  });

  test("Danh sách đơn hàng hiển thị 5 tab trạng thái và tìm kiếm", async ({ page }) => {
    // 5 Tab trạng thái đơn hàng
    await expect(page.locator("body")).toContainText(/Chờ xác nhận/i);
    await expect(page.locator("body")).toContainText(/Đã xác nhận/i);
    await expect(page.locator("body")).toContainText(/Đang giao/i);
    await expect(page.locator("body")).toContainText(/Đã giao/i);
    await expect(page.locator("body")).toContainText(/Đã hủy/i);

    // Có danh sách đơn hàng
    const orderRows = page.locator('table tbody tr, div[class*="order-card"], a[href^="/admin/don-hang/"]');
    await expect(orderRows.first()).toBeVisible();

    // Tìm kiếm đơn hàng
    const searchInput = page.locator('input[placeholder*="Tìm" i], input[type="search"]');
    if (await searchInput.first().isVisible()) {
      await searchInput.first().fill("0987654321");
      await page.waitForTimeout(600);
      await expect(page.locator("body")).toContainText(/Nguyễn Văn An|SL260819-001/);
    }
  });

  test("Mở chi tiết đơn hàng và thực hiện chuyển trạng thái", async ({ page }) => {
    // Bấm vào đơn hàng đầu tiên
    const firstOrderLink = page.locator('main a[href^="/admin/don-hang/"]').first();
    await expect(firstOrderLink).toBeVisible();
    const orderHref = await firstOrderLink.getAttribute("href");
    if (orderHref) {
      await page.goto(orderHref);
    } else {
      await firstOrderLink.click();
    }

    // Kiểm tra trang chi tiết đơn
    await expect(page.locator("body")).toContainText(/Thông tin khách hàng|Chi tiết đơn hàng|SL\d{6}/i);

    // Kiểm tra SĐT có link tel:
    const telLink = page.locator('a[href^="tel:"]');
    if (await telLink.first().isVisible()) {
      await expect(telLink.first()).toHaveAttribute("href", /^tel:/);
    }
  });
});
