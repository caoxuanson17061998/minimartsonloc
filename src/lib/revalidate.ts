import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  PRODUCTS: "products",
  CATEGORIES: "categories",
  BANNERS: "banners",
  SETTINGS: "store-settings",
  PROMOTIONS: "promotions",
} as const;

/**
 * Revalidate cache khi catalog (sản phẩm/danh mục) thay đổi
 */
export function revalidateCatalog() {
  try {
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/danh-muc/[slug]", "page");
    revalidatePath("/san-pham/[slug]", "page");
    revalidateTag(CACHE_TAGS.PRODUCTS);
    revalidateTag(CACHE_TAGS.CATEGORIES);
  } catch {
    // Ignored in non-Next request context (e.g. tests)
  }
}

/**
 * Revalidate khi Banner thay đổi
 */
export function revalidateBanners() {
  try {
    revalidatePath("/");
    revalidatePath("/admin/banner");
    revalidateTag(CACHE_TAGS.BANNERS);
  } catch {
    // Ignored
  }
}

/**
 * Revalidate khi Cài đặt cửa hàng thay đổi
 */
export function revalidateSettings() {
  try {
    revalidatePath("/", "layout");
    revalidateTag(CACHE_TAGS.SETTINGS);
  } catch {
    // Ignored
  }
}

/**
 * Revalidate khi Khuyến mãi thay đổi
 */
export function revalidatePromotions() {
  try {
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath("/gio-hang");
    revalidateTag(CACHE_TAGS.PROMOTIONS);
  } catch {
    // Ignored
  }
}
