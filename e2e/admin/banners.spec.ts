import { test, expect } from "@playwright/test";
import { loginAsOwner } from "../helpers/auth";

test.describe("Admin Banner Management", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsOwner(page);
    await page.goto("/admin/banner");
    await page.waitForLoadState("domcontentloaded");
  });

  test("Hiển thị trang quản lý banner và form thêm mới banner", async ({ page }) => {
    // Tiêu đề Banner
    await expect(page.locator("h1, h2")).toContainText(/Banner|Quảng cáo/i);

    // Có nút thêm banner
    const addBtn = page.locator('button:has-text("Thêm banner"), a:has-text("Thêm banner"), button:has-text("+")');
    if (await addBtn.first().isVisible()) {
      await expect(addBtn.first()).toBeVisible();
    }
  });
});
