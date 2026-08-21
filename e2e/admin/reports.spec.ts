import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Reports & Analytics", () => {
  test("OWNER truy cập trang báo cáo và xem các chỉ số kinh doanh", async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/bao-cao");

    // Tiêu đề trang báo cáo
    await expect(page.locator("h1, h2").first()).toContainText(/Báo cáo/i);

    // Các chỉ số chính: Doanh thu, Đơn hàng, Giá trị trung bình
    await expect(page.locator("body")).toContainText(/Doanh thu/i);
    await expect(page.locator("body")).toContainText(/Đơn hàng/i);

    // Date range selector hoặc bộ lọc thời gian
    const dateFilter = page.locator('select, button:has-text("Hôm nay"), button:has-text("30 ngày"), button:has-text("Tháng này")');
    await expect(dateFilter.first()).toBeVisible();
  });
});
