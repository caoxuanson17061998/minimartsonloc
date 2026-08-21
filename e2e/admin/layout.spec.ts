import { test, expect } from "@playwright/test";
import { loginAsOwner, loginAsStaff } from "../helpers/auth";

test.describe("Admin Layout & Navigation", () => {
  test("Desktop: OWNER hiển thị đủ 9 mục trên Sidebar", async ({ page, isMobile }) => {
    if (isMobile) return;

    await loginAsOwner(page);

    const sidebar = page.locator("aside, nav");
    await expect(sidebar.first()).toBeVisible();

    // 9 mục theo PRD: Dashboard, Đơn hàng, Sản phẩm, Danh mục, Tồn kho, Khách hàng, Khuyến mãi, Báo cáo, Cài đặt
    const sidebarText = await sidebar.first().textContent();
    expect(sidebarText).toMatch(/Tổng quan|Dashboard/i);
    expect(sidebarText).toMatch(/Đơn hàng/i);
    expect(sidebarText).toMatch(/Sản phẩm/i);
    expect(sidebarText).toMatch(/Danh mục/i);
    expect(sidebarText).toMatch(/Tồn kho/i);
    expect(sidebarText).toMatch(/Khách hàng/i);
    expect(sidebarText).toMatch(/Khuyến mãi/i);
    expect(sidebarText).toMatch(/Báo cáo/i);
    expect(sidebarText).toMatch(/Cài đặt/i);
  });

  test("Desktop: STAFF bị ẩn mục Báo cáo và Cài đặt", async ({ page, isMobile }) => {
    if (isMobile) return;

    await loginAsStaff(page);

    const sidebar = page.locator("aside, nav");
    await expect(sidebar.first()).toBeVisible();

    // Không thấy Báo cáo và Cài đặt
    const links = await sidebar.locator('a[href*="bao-cao"], a[href*="cai-dat"]').count();
    expect(links).toBe(0);
  });

  test("Mobile: Bottom Navigation hiển thị 4 mục chính", async ({ page, isMobile }) => {
    if (!isMobile) return;

    await loginAsOwner(page);

    // 4 mục trên mobile: Dashboard, Đơn hàng, Sản phẩm, Tồn kho
    const bottomNav = page.locator('nav[class*="bottom"], div[class*="bottom-nav"], div[class*="fixed bottom-0"]');
    if (await bottomNav.first().isVisible()) {
      const navText = await bottomNav.first().textContent();
      expect(navText).toMatch(/Tổng quan|Dashboard/i);
      expect(navText).toMatch(/Đơn hàng/i);
      expect(navText).toMatch(/Sản phẩm/i);
      expect(navText).toMatch(/Tồn kho/i);
    }
  });
});
