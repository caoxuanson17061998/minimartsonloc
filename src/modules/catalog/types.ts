import type { Category, Product, ProductImage, ProductVariant } from "@prisma/client";

export type ProductWithDetails = Product & {
  category: Category;
  images: ProductImage[];
  variants: ProductVariant[];
};
