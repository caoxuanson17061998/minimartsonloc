import { describe, it, expect, vi, beforeEach } from "vitest";
import { CartService } from "@/modules/cart/cart.service";
import { CartRepository } from "@/modules/cart/cart.repository";
import { PromotionRepository } from "@/modules/promotion/promotion.repository";
import type { PromotionWithTargets } from "@/modules/promotion/types";

describe("CartService (Task 21)", () => {
  let cartRepo: CartRepository;
  let promoRepo: PromotionRepository;
  let service: CartService;

  const now = new Date("2026-08-20T12:00:00Z");

  const mockProduct = {
    id: "prod-chao",
    name: "Chảo chống dính sâu lòng",
    nameNormalized: "chao chong dinh sau long",
    slug: "chao-chong-dinh",
    categoryId: "cat-noi-chao",
    isVisible: true,
    category: {
      id: "cat-noi-chao",
      name: "Nồi chảo",
      slug: "noi-chao",
      isVisible: true,
    },
    images: [{ id: "img-1", url: "https://example.com/chao.jpg", sortOrder: 0 }],
  };

  const mockVariant1 = {
    id: "var-26cm",
    productId: "prod-chao",
    optionValue: "26cm",
    price: 350000,
    salePrice: 320000,
    stockQty: 5,
    isDefault: false,
    product: mockProduct,
  };

  const mockVariant2 = {
    id: "var-28cm",
    productId: "prod-chao",
    optionValue: "28cm",
    price: 400000,
    salePrice: null,
    stockQty: 2,
    isDefault: false,
    product: mockProduct,
  };

  beforeEach(() => {
    cartRepo = new CartRepository();
    promoRepo = new PromotionRepository();
    service = new CartService(cartRepo, promoRepo);
  });

  it("should return empty validated cart when input is empty", async () => {
    const result = await service.validateCart([], undefined, now);
    expect(result).toEqual({
      items: [],
      subtotal: 0,
      hasUnavailableItems: false,
    });
  });

  it("should validate and calculate prices correctly for valid cart items", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant1 as any]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);

    const result = await service.validateCart(
      [{ variantId: "var-26cm", quantity: 2 }],
      undefined,
      now
    );

    expect(result.hasUnavailableItems).toBe(false);
    expect(result.items.length).toBe(1);
    expect(result.items[0]).toMatchObject({
      variantId: "var-26cm",
      productName: "Chảo chống dính sâu lòng",
      variantLabel: "26cm",
      price: 350000,
      salePrice: 320000,
      effectivePrice: 320000,
      quantity: 2,
      isAvailable: true,
    });
    expect(result.subtotal).toBe(640000);
  });

  it("should mark item as unavailable when variant does not exist in database", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);

    const result = await service.validateCart(
      [{ variantId: "var-unknown", quantity: 1 }],
      undefined,
      now
    );

    expect(result.hasUnavailableItems).toBe(true);
    expect(result.items[0].isAvailable).toBe(false);
    expect(result.items[0].unavailableReason).toContain("không còn tồn tại");
    expect(result.subtotal).toBe(0);
  });

  it("should mark item as unavailable when product or category is hidden", async () => {
    const hiddenProductVariant = {
      ...mockVariant1,
      product: {
        ...mockProduct,
        isVisible: false,
      },
    };

    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([hiddenProductVariant as any]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);

    const result = await service.validateCart(
      [{ variantId: "var-26cm", quantity: 1 }],
      undefined,
      now
    );

    expect(result.hasUnavailableItems).toBe(true);
    expect(result.items[0].isAvailable).toBe(false);
    expect(result.items[0].unavailableReason).toContain("tạm ngừng kinh doanh");
    expect(result.subtotal).toBe(0);
  });

  it("should mark item as unavailable when variant is out of stock (stockQty = 0)", async () => {
    const outOfStockVariant = {
      ...mockVariant1,
      stockQty: 0,
    };

    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([outOfStockVariant as any]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);

    const result = await service.validateCart(
      [{ variantId: "var-26cm", quantity: 1 }],
      undefined,
      now
    );

    expect(result.hasUnavailableItems).toBe(true);
    expect(result.items[0].isAvailable).toBe(false);
    expect(result.items[0].unavailableReason).toContain("hết hàng");
    expect(result.subtotal).toBe(0);
  });

  it("should automatically reduce quantity when requested quantity exceeds available stock", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant2 as any]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);

    // Requesting 5 items, but only 2 in stock
    const result = await service.validateCart(
      [{ variantId: "var-28cm", quantity: 5 }],
      undefined,
      now
    );

    expect(result.hasUnavailableItems).toBe(false);
    expect(result.items[0].isAvailable).toBe(true);
    expect(result.items[0].quantity).toBe(2);
    expect(result.items[0].unavailableReason).toContain("tự động giảm từ 5 xuống 2");
    expect(result.subtotal).toBe(400000 * 2);
  });

  it("should apply active category/product promotions to calculate lowest effective price", async () => {
    const activePromo: PromotionWithTargets = {
      id: "promo-1",
      name: "Giảm 10% Nồi chảo",
      discountType: "PERCENT",
      discountValue: 10,
      scope: "CATEGORY",
      couponCode: null,
      minOrderValue: null,
      maxUses: null,
      usedCount: 0,
      startAt: new Date("2026-08-01"),
      endAt: new Date("2026-08-30"),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      targets: [
        {
          id: "t-1",
          promotionId: "promo-1",
          productId: null,
          categoryId: "cat-noi-chao",
        },
      ],
    };

    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant2 as any]);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([activePromo]);

    const result = await service.validateCart(
      [{ variantId: "var-28cm", quantity: 1 }],
      undefined,
      now
    );

    // Price is 400.000đ - 10% = 360.000đ
    expect(result.items[0].effectivePrice).toBe(360000);
    expect(result.subtotal).toBe(360000);
  });
});
