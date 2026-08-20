import { z } from "zod";

// ----------------------------------------------------
// Category Schema
// ----------------------------------------------------
export const categorySchema = z.object({
  name: z.string().min(1, "Tên danh mục không được để trống"),
  slug: z.string().optional(),
  imageUrl: z.string().optional().nullable().or(z.literal("")),
  sortOrder: z.coerce.number().int().default(0),
  isVisible: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categorySchema>;

// ----------------------------------------------------
// Product Variant Schema
// ----------------------------------------------------
export const productVariantSchema = z
  .object({
    id: z.string().optional(),
    optionValue: z.string().optional().nullable(),
    price: z.coerce.number().int().min(0, "Giá gốc không được âm"),
    salePrice: z.coerce
      .number()
      .int()
      .min(0, "Giá khuyến mãi không được âm")
      .optional()
      .nullable(),
    stockQty: z.coerce.number().int().min(0, "Số lượng tồn kho không được âm").default(0),
    isDefault: z.boolean().default(false),
  })
  .refine(
    (data) => {
      if (data.salePrice !== undefined && data.salePrice !== null && data.salePrice > 0) {
        return data.salePrice < data.price;
      }
      return true;
    },
    {
      message: "Giá khuyến mãi phải nhỏ hơn giá gốc.",
      path: ["salePrice"],
    }
  );

export type ProductVariantInput = z.infer<typeof productVariantSchema>;

// ----------------------------------------------------
// Product Image Schema
// ----------------------------------------------------
export const productImageSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1, "Đường dẫn ảnh không được để trống"),
  sortOrder: z.number().int().default(0),
});

export type ProductImageInput = z.infer<typeof productImageSchema>;

// ----------------------------------------------------
// Product Schema
// ----------------------------------------------------
export const productSchema = z
  .object({
    name: z.string().min(1, "Tên sản phẩm không được để trống"),
    categoryId: z.string().min(1, "Vui lòng chọn danh mục cho sản phẩm"),
    description: z.string().optional().nullable(),
    specs: z.string().optional().nullable(),
    isVisible: z.boolean().default(true),
    variantAttributeName: z.string().optional().nullable(),
    // Single variant or default pricing when no variants
    price: z.coerce.number().int().min(0, "Giá bán không được âm").optional(),
    salePrice: z.coerce.number().int().min(0, "Giá khuyến mãi không được âm").optional().nullable(),
    stockQty: z.coerce.number().int().min(0, "Số lượng tồn kho không được âm").optional(),
    // Variants array when product has variants
    hasVariants: z.boolean().default(false),
    variants: z.array(productVariantSchema).optional(),
    // Images
    images: z.array(productImageSchema).default([]),
  })
  .refine(
    (data) => {
      if (
        !data.hasVariants &&
        data.salePrice !== undefined &&
        data.salePrice !== null &&
        data.salePrice > 0
      ) {
        const p = data.price ?? 0;
        return data.salePrice < p;
      }
      return true;
    },
    {
      message: "Giá khuyến mãi phải nhỏ hơn giá gốc.",
      path: ["salePrice"],
    }
  );

export type ProductInput = z.infer<typeof productSchema>;

// ----------------------------------------------------
// Filter Schema for Admin Product List
// ----------------------------------------------------
export interface ProductListFilter {
  search?: string;
  categoryId?: string;
  stockStatus?: "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  isVisible?: boolean;
  page?: number;
  pageSize?: number;
}

// ----------------------------------------------------
// Filter Schema for Storefront Product Catalog
// ----------------------------------------------------
export interface StorefrontProductFilter {
  search?: string;
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  onSaleOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  pageSize?: number;
}
