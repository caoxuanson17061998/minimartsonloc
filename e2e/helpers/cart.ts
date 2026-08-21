import { Page } from "@playwright/test";

export const CART_STORAGE_KEY = "minimart_sonloc_cart";

/**
 * Xóa sạch giỏ hàng trong localStorage
 */
export async function clearCart(page: Page) {
  await page.evaluate((key) => {
    localStorage.removeItem(key);
    window.dispatchEvent(new Event("cart_updated"));
  }, CART_STORAGE_KEY);
}

/**
 * Thêm sản phẩm vào giỏ hàng thông qua localStorage
 */
export async function setCartItems(
  page: Page,
  items: Array<{ variantId: string; productId: string; quantity: number }>
) {
  await page.evaluate(
    ({ key, items }) => {
      localStorage.setItem(key, JSON.stringify(items));
      window.dispatchEvent(new Event("cart_updated"));
    },
    { key: CART_STORAGE_KEY, items }
  );
}
