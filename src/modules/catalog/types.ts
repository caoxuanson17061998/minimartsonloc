import type { Category, Product, ProductImage, ProductVariant, Banner } from "@prisma/client";

export type ProductWithRelations = Product & {
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
};

export interface CategoryWithProductCount extends Category {
  _count: {
    products: number;
  };
}

export type ProductWithDetails = ProductWithRelations;

export type StorefrontProductItem = ProductWithRelations & {
  effectivePrice: number;
  basePrice: number;
  isDiscounted: boolean;
  discountPercentage: number;
  appliedPromotionName: string | null;
  stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  stockLabel: string;
  primaryImage: string;
};

export type ProcessedVariant = ProductVariant & {
  effectivePrice: number;
  basePrice: number;
  isDiscounted: boolean;
  discountPercentage: number;
  appliedPromotionName: string | null;
  stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
  stockLabel: string;
};

export type StorefrontProductDetail = Omit<StorefrontProductItem, "variants"> & {
  variants: ProcessedVariant[];
};

export type BannerItem = Banner;

