import type {
  Promotion,
  PromotionTarget,
  DiscountType,
  PromotionScope,
  Category,
  Product,
} from "@prisma/client";

export type { Promotion, PromotionTarget, DiscountType, PromotionScope };

export type PromotionDerivedStatus = "UPCOMING" | "ACTIVE" | "EXPIRED";

export interface PromotionWithTargets extends Promotion {
  targets: (PromotionTarget & {
    product?: (Product & { category?: Category | null }) | null;
    category?: Category | null;
  })[];
}

export interface PromotionItemDTO {
  id: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  scope: PromotionScope;
  couponCode: string | null;
  minOrderValue: number | null;
  maxUses: number | null;
  usedCount: number;
  startAt: Date;
  endAt: Date;
  isActive: boolean;
  derivedStatus: PromotionDerivedStatus;
  targetProductIds: string[];
  targetCategoryIds: string[];
  targetLabels: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PromotionStatsDTO {
  total: number;
  activeCount: number;
  upcomingCount: number;
  expiredCount: number;
}

export interface PromotionFilterParams {
  search?: string;
  status?: "ALL" | PromotionDerivedStatus;
  discountType?: "ALL" | DiscountType;
  scope?: "ALL" | PromotionScope;
  page?: number;
  pageSize?: number;
}

export interface EffectivePriceResult {
  basePrice: number;
  effectivePrice: number;
  isDiscounted: boolean;
  discountPercentage: number;
  appliedPromotionName?: string | null;
  appliedPromotionId?: string | null;
}

export interface CouponValidationResult {
  isValid: boolean;
  discountAmount: number;
  message?: string;
  promotion?: Promotion | null;
}

export interface OrderPricingItemInput {
  variantId: string;
  productId: string;
  categoryId: string;
  price: number;
  salePrice?: number | null;
  quantity: number;
}

export interface OrderPricingResult {
  items: Array<
    OrderPricingItemInput & {
      unitPrice: number;
      effectivePrice: number;
      lineTotal: number;
      isDiscounted: boolean;
      discountPercentage: number;
      appliedPromotionName?: string | null;
    }
  >;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  isFreeShipping: boolean;
  amountNeededForFreeShipping: number;
  total: number;
  couponCode?: string | null;
  couponMessage?: string | null;
}
