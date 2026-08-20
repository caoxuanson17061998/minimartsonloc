import { describe, it, expect } from "vitest";
import {
  calculateEffectivePrice,
  validateCoupon,
  calculateOrderPricing,
} from "@/modules/promotion/pricing.engine";
import type { PromotionWithTargets, Promotion } from "@/modules/promotion/types";

describe("Pricing Engine & Coupon Validation (Task 15)", () => {
  const fixedNow = new Date("2026-08-20T12:00:00Z");
  const pastDate = new Date("2026-08-01T00:00:00Z");
  const futureDate = new Date("2026-08-30T23:59:59Z");

  const productPromoPercent: PromotionWithTargets = {
    id: "promo-prod-pct",
    name: "Giảm 20% Chảo chống dính",
    discountType: "PERCENT",
    discountValue: 20,
    scope: "PRODUCT",
    couponCode: null,
    minOrderValue: null,
    maxUses: null,
    usedCount: 0,
    startAt: pastDate,
    endAt: futureDate,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    targets: [
      {
        id: "t-1",
        promotionId: "promo-prod-pct",
        productId: "prod-chao",
        categoryId: null,
      },
    ],
  };

  const productPromoFixed: PromotionWithTargets = {
    id: "promo-prod-fixed",
    name: "Giảm 60k Chảo chống dính",
    discountType: "FIXED",
    discountValue: 60000,
    scope: "PRODUCT",
    couponCode: null,
    minOrderValue: null,
    maxUses: null,
    usedCount: 0,
    startAt: pastDate,
    endAt: futureDate,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    targets: [
      {
        id: "t-2",
        promotionId: "promo-prod-fixed",
        productId: "prod-chao",
        categoryId: null,
      },
    ],
  };

  const categoryPromoPercent: PromotionWithTargets = {
    id: "promo-cat-pct",
    name: "Giảm 10% Toàn bộ Nồi Chảo",
    discountType: "PERCENT",
    discountValue: 10,
    scope: "CATEGORY",
    couponCode: null,
    minOrderValue: null,
    maxUses: null,
    usedCount: 0,
    startAt: pastDate,
    endAt: futureDate,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    targets: [
      {
        id: "t-3",
        promotionId: "promo-cat-pct",
        productId: null,
        categoryId: "cat-noi-chao",
      },
    ],
  };

  describe("calculateEffectivePrice", () => {
    it("should return base price when there are no promotions or salePrice", () => {
      const result = calculateEffectivePrice({
        price: 200000,
        salePrice: null,
        productId: "prod-am",
        categoryId: "cat-dien",
        activePromotions: [],
        now: fixedNow,
      });

      expect(result).toEqual({
        basePrice: 200000,
        effectivePrice: 200000,
        isDiscounted: false,
        discountPercentage: 0,
        appliedPromotionName: null,
        appliedPromotionId: null,
      });
    });

    it("should apply variant salePrice if available and lower than base price", () => {
      const result = calculateEffectivePrice({
        price: 200000,
        salePrice: 180000,
        productId: "prod-am",
        categoryId: "cat-dien",
        activePromotions: [],
        now: fixedNow,
      });

      expect(result.effectivePrice).toBe(180000);
      expect(result.isDiscounted).toBe(true);
      expect(result.discountPercentage).toBe(10);
    });

    it("should apply product percent discount", () => {
      const result = calculateEffectivePrice({
        price: 200000,
        salePrice: null,
        productId: "prod-chao",
        categoryId: "cat-noi-chao",
        activePromotions: [productPromoPercent],
        now: fixedNow,
      });

      // 200k - 20% = 160k
      expect(result.effectivePrice).toBe(160000);
      expect(result.isDiscounted).toBe(true);
      expect(result.discountPercentage).toBe(20);
      expect(result.appliedPromotionName).toBe("Giảm 20% Chảo chống dính");
    });

    it("should apply category percent discount if product matches category", () => {
      const result = calculateEffectivePrice({
        price: 300000,
        salePrice: null,
        productId: "prod-noi",
        categoryId: "cat-noi-chao",
        activePromotions: [categoryPromoPercent],
        now: fixedNow,
      });

      // 300k - 10% = 270k
      expect(result.effectivePrice).toBe(270000);
      expect(result.isDiscounted).toBe(true);
      expect(result.discountPercentage).toBe(10);
    });

    it("should strictly follow non-compounding rule: select lowest price among salePrice, product promo and category promo", () => {
      // Base: 200.000đ
      // salePrice: 170.000đ
      // productPromoPercent (-20% from base 200k): 160.000đ
      // productPromoFixed (-60k from base 200k): 140.000đ (Lowest!)
      // categoryPromoPercent (-10% from base 200k): 180.000đ
      const result = calculateEffectivePrice({
        price: 200000,
        salePrice: 170000,
        productId: "prod-chao",
        categoryId: "cat-noi-chao",
        activePromotions: [
          productPromoPercent,
          productPromoFixed,
          categoryPromoPercent,
        ],
        now: fixedNow,
      });

      // Lowest is 140.000đ (productPromoFixed), NOT compounded discounts!
      expect(result.effectivePrice).toBe(140000);
      expect(result.appliedPromotionName).toBe("Giảm 60k Chảo chống dính");
      expect(result.discountPercentage).toBe(30);
    });
  });

  describe("validateCoupon", () => {
    const validPercentCoupon: Promotion = {
      id: "coupon-1",
      name: "Giảm 10% đơn hàng",
      discountType: "PERCENT",
      discountValue: 10,
      scope: "ORDER",
      couponCode: "GIAM10",
      minOrderValue: 200000,
      maxUses: 50,
      usedCount: 5,
      startAt: pastDate,
      endAt: futureDate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const validFixedCoupon: Promotion = {
      id: "coupon-2",
      name: "Giảm 50.000đ đơn hàng",
      discountType: "FIXED",
      discountValue: 50000,
      scope: "ORDER",
      couponCode: "SONLOC50K",
      minOrderValue: 300000,
      maxUses: 100,
      usedCount: 20,
      startAt: pastDate,
      endAt: futureDate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should validate percentage coupon successfully when conditions are met", () => {
      const result = validateCoupon({
        couponCode: "GIAM10",
        subtotal: 500000,
        couponPromotion: validPercentCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(50000); // 10% of 500k
    });

    it("should validate fixed amount coupon successfully when conditions are met", () => {
      const result = validateCoupon({
        couponCode: "SONLOC50K",
        subtotal: 400000,
        couponPromotion: validFixedCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(50000);
    });

    it("should reject coupon when subtotal does not reach minOrderValue", () => {
      const result = validateCoupon({
        couponCode: "SONLOC50K",
        subtotal: 250000, // < minOrderValue 300k
        couponPromotion: validFixedCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(false);
      expect(result.discountAmount).toBe(0);
      expect(result.message).toContain("Đơn hàng tối thiểu 300.000đ");
    });

    it("should reject coupon when maxUses is reached", () => {
      const exhaustedCoupon: Promotion = {
        ...validPercentCoupon,
        usedCount: 50,
        maxUses: 50,
      };

      const result = validateCoupon({
        couponCode: "GIAM10",
        subtotal: 500000,
        couponPromotion: exhaustedCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(false);
      expect(result.message).toContain("hết lượt sử dụng");
    });

    it("should reject coupon when expired", () => {
      const expiredCoupon: Promotion = {
        ...validPercentCoupon,
        endAt: new Date("2026-08-10T00:00:00Z"), // before fixedNow
      };

      const result = validateCoupon({
        couponCode: "GIAM10",
        subtotal: 500000,
        couponPromotion: expiredCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(false);
      expect(result.message).toContain("hết hạn");
    });

    it("should cap discount amount at subtotal so discount never exceeds order value", () => {
      const hugeDiscountCoupon: Promotion = {
        id: "huge-coupon",
        name: "Giảm 500k",
        discountType: "FIXED",
        discountValue: 500000,
        scope: "ORDER",
        couponCode: "HUGE500",
        minOrderValue: null,
        maxUses: null,
        usedCount: 0,
        startAt: pastDate,
        endAt: futureDate,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = validateCoupon({
        couponCode: "HUGE500",
        subtotal: 300000, // subtotal is less than 500k discount
        couponPromotion: hugeDiscountCoupon,
        now: fixedNow,
      });

      expect(result.isValid).toBe(true);
      expect(result.discountAmount).toBe(300000); // capped at subtotal!
    });
  });

  describe("calculateOrderPricing", () => {
    it("should calculate line totals, standard shipping fee, and amount needed for freeship", () => {
      const result = calculateOrderPricing({
        items: [
          {
            variantId: "var-1",
            productId: "prod-1",
            categoryId: "cat-1",
            price: 150000,
            salePrice: null,
            quantity: 2, // 300.000đ
          },
        ],
        shippingFee: 30000,
        freeShippingThreshold: 500000,
        now: fixedNow,
      });

      expect(result.subtotal).toBe(300000);
      expect(result.shippingFee).toBe(30000);
      expect(result.isFreeShipping).toBe(false);
      expect(result.amountNeededForFreeShipping).toBe(200000);
      expect(result.total).toBe(330000); // 300k + 30k
    });

    it("should grant free shipping when subtotal reaches freeShippingThreshold", () => {
      const result = calculateOrderPricing({
        items: [
          {
            variantId: "var-1",
            productId: "prod-1",
            categoryId: "cat-1",
            price: 260000,
            salePrice: null,
            quantity: 2, // 520.000đ >= 500.000đ
          },
        ],
        shippingFee: 30000,
        freeShippingThreshold: 500000,
        now: fixedNow,
      });

      expect(result.subtotal).toBe(520000);
      expect(result.shippingFee).toBe(0);
      expect(result.isFreeShipping).toBe(true);
      expect(result.amountNeededForFreeShipping).toBe(0);
      expect(result.total).toBe(520000);
    });

    it("should apply voucher discount and calculate final total correctly", () => {
      const coupon: Promotion = {
        id: "coupon-1",
        name: "Giảm 50.000đ",
        discountType: "FIXED",
        discountValue: 50000,
        scope: "ORDER",
        couponCode: "GIAM50K",
        minOrderValue: 300000,
        maxUses: 100,
        usedCount: 0,
        startAt: pastDate,
        endAt: futureDate,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = calculateOrderPricing({
        items: [
          {
            variantId: "var-1",
            productId: "prod-1",
            categoryId: "cat-1",
            price: 200000,
            salePrice: null,
            quantity: 2, // subtotal = 400.000đ
          },
        ],
        couponPromotion: coupon,
        shippingFee: 30000,
        freeShippingThreshold: 500000,
        now: fixedNow,
      });

      expect(result.subtotal).toBe(400000);
      expect(result.discountAmount).toBe(50000);
      expect(result.shippingFee).toBe(30000);
      expect(result.total).toBe(380000); // 400k - 50k + 30k
      expect(result.couponCode).toBe("GIAM50K");
    });
  });
});
