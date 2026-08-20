import { describe, it, expect, vi, beforeEach } from "vitest";
import { ProductService } from "@/modules/catalog/product.service";
import { ProductRepository } from "@/modules/catalog/product.repository";
import { CategoryRepository } from "@/modules/catalog/category.repository";
import { BannerRepository } from "@/modules/catalog/banner.repository";
import { PromotionRepository } from "@/modules/promotion/promotion.repository";
import { SettingsRepository } from "@/modules/settings/repository";

describe("Storefront Product & Catalog Integration Tests", () => {
  let productService: ProductService;
  let mockProductRepo: ProductRepository;
  let mockCatRepo: CategoryRepository;
  let mockBannerRepo: BannerRepository;
  let mockPromoRepo: PromotionRepository;
  let mockSettingsRepo: SettingsRepository;

  const mockCategory = {
    id: "cat-1",
    name: "Nồi, xoong, chảo",
    slug: "noi-xoong-chao",
    imageUrl: "/cat1.jpg",
    sortOrder: 1,
    isVisible: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockProductInStock = {
    id: "prod-1",
    name: "Chảo chống dính 28cm",
    nameNormalized: "chao chong dinh 28cm",
    slug: "chao-chong-dinh-28cm",
    categoryId: "cat-1",
    description: "Chảo chống dính tốt",
    specs: "Đường kính 28cm",
    isVisible: true,
    variantAttributeName: null,
    minPrice: 200000,
    totalStock: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: mockCategory,
    variants: [
      {
        id: "var-1",
        productId: "prod-1",
        optionValue: null,
        price: 250000,
        salePrice: 200000,
        stockQty: 10,
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    images: [
      { id: "img-1", productId: "prod-1", url: "/chao.jpg", sortOrder: 0, createdAt: new Date() },
    ],
  };

  const mockProductLowStock = {
    id: "prod-2",
    name: "Nồi cơm điện tử",
    nameNormalized: "noi com dien tu",
    slug: "noi-com-dien-tu",
    categoryId: "cat-1",
    description: "Nồi cơm cao cấp",
    specs: "1.8L",
    isVisible: true,
    variantAttributeName: null,
    minPrice: 500000,
    totalStock: 3,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: mockCategory,
    variants: [
      {
        id: "var-2",
        productId: "prod-2",
        optionValue: null,
        price: 500000,
        salePrice: null,
        stockQty: 3,
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    images: [
      { id: "img-2", productId: "prod-2", url: "/noicom.jpg", sortOrder: 0, createdAt: new Date() },
    ],
  };

  const mockProductOutOfStock = {
    id: "prod-3",
    name: "Bộ dao làm bếp",
    nameNormalized: "bo dao lam bep",
    slug: "bo-dao-lam-bep",
    categoryId: "cat-1",
    description: "Dao sắc bén",
    specs: "6 món",
    isVisible: true,
    variantAttributeName: null,
    minPrice: 150000,
    totalStock: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: mockCategory,
    variants: [
      {
        id: "var-3",
        productId: "prod-3",
        optionValue: null,
        price: 150000,
        salePrice: null,
        stockQty: 0,
        isDefault: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    images: [
      { id: "img-3", productId: "prod-3", url: "/dao.jpg", sortOrder: 0, createdAt: new Date() },
    ],
  };

  beforeEach(() => {
    mockProductRepo = {
      findProducts: vi.fn(),
      findById: vi.fn(),
      findBySlug: vi.fn(),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
      toggleVisibility: vi.fn(),
      deleteProduct: vi.fn(),
      findStorefrontProducts: vi.fn().mockResolvedValue({
        items: [mockProductInStock, mockProductLowStock, mockProductOutOfStock],
        total: 3,
        page: 1,
        pageSize: 12,
        totalPages: 1,
      }),
      findStorefrontProductBySlug: vi.fn().mockResolvedValue(mockProductInStock),
      findSearchSuggestions: vi.fn().mockResolvedValue([mockProductInStock]),
      findRelatedProducts: vi.fn().mockResolvedValue([mockProductLowStock]),
      findFeaturedProducts: vi.fn().mockResolvedValue([mockProductInStock]),
      findBestSellers: vi.fn().mockResolvedValue([mockProductInStock]),
      findNewArrivals: vi.fn().mockResolvedValue([mockProductInStock]),
    } as unknown as ProductRepository;

    mockCatRepo = {
      findAllCategories: vi.fn(),
      findVisibleCategories: vi.fn().mockResolvedValue([mockCategory]),
      findById: vi.fn(),
      findBySlug: vi.fn(),
      findByName: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      toggleVisibility: vi.fn(),
      delete: vi.fn(),
      countProducts: vi.fn(),
    } as unknown as CategoryRepository;

    mockBannerRepo = {
      findActiveBanners: vi.fn().mockResolvedValue([
        {
          id: "banner-1",
          imageUrl: "/banner1.jpg",
          title: "Khuyến mãi mùa hè",
          linkUrl: "/danh-muc/noi-xoong-chao",
          sortOrder: 1,
          startAt: null,
          endAt: null,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]),
      findAllBanners: vi.fn(),
    } as unknown as BannerRepository;

    mockPromoRepo = {
      findActivePromotions: vi.fn().mockResolvedValue([]),
      findActivePromotionsForPricing: vi.fn().mockResolvedValue([]),
      findAllPromotions: vi.fn(),
      findById: vi.fn(),
      findByCouponCode: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      toggleActive: vi.fn(),
      delete: vi.fn(),
      incrementUsedCount: vi.fn(),
    } as unknown as PromotionRepository;

    mockSettingsRepo = {
      getStoreSettings: vi.fn().mockResolvedValue({
        id: 1,
        storeName: "Minimart Sonloc",
        phone: "0912345678",
        address: "123 Đường Gia Dụng",
        openingHours: "8:00 - 21:30",
        shippingFee: 30000,
        freeShippingThreshold: 500000,
        lowStockThreshold: 5,
        codEnabled: true,
        sepayEnabled: true,
        shippingPolicy: "Giao hàng nhanh",
        returnPolicy: "Đổi trả 7 ngày",
        updatedAt: new Date(),
      }),
      updateStoreSettings: vi.fn(),
      findStaffUsers: vi.fn(),
      findUserByEmail: vi.fn(),
      findUserById: vi.fn(),
      createStaffUser: vi.fn(),
      updateUserStatus: vi.fn(),
      deleteStaffUser: vi.fn(),
    } as unknown as SettingsRepository;

    productService = new ProductService(
      mockProductRepo,
      mockCatRepo,
      mockBannerRepo,
      mockPromoRepo,
      mockSettingsRepo
    );
  });

  it("should retrieve storefront products with calculated effective prices and stock labels", async () => {
    const result = await productService.getStorefrontProducts({
      categorySlug: "noi-xoong-chao",
      page: 1,
      pageSize: 12,
    });

    expect(result.items.length).toBe(3);

    // Item 1: In stock, discounted
    expect(result.items[0].effectivePrice).toBe(200000);
    expect(result.items[0].basePrice).toBe(250000);
    expect(result.items[0].isDiscounted).toBe(true);
    expect(result.items[0].discountPercentage).toBe(20);
    expect(result.items[0].stockStatus).toBe("IN_STOCK");
    expect(result.items[0].stockLabel).toBe("Còn hàng");

    // Item 2: Low stock (3 <= threshold 5)
    expect(result.items[1].effectivePrice).toBe(500000);
    expect(result.items[1].isDiscounted).toBe(false);
    expect(result.items[1].stockStatus).toBe("LOW_STOCK");
    expect(result.items[1].stockLabel).toBe("Sắp hết hàng · còn 3");

    // Item 3: Out of stock
    expect(result.items[2].stockStatus).toBe("OUT_OF_STOCK");
    expect(result.items[2].stockLabel).toBe("Hết hàng");
  });

  it("should retrieve PDP product with variants pricing", async () => {
    const product = await productService.getStorefrontProductBySlug("chao-chong-dinh-28cm");

    expect(product.name).toBe("Chảo chống dính 28cm");
    expect(product.effectivePrice).toBe(200000);
    expect(product.variants.length).toBe(1);
    expect(product.variants[0].effectivePrice).toBe(200000);
    expect(product.variants[0].stockStatus).toBe("IN_STOCK");
  });

  it("should retrieve homepage sections correctly", async () => {
    const sections = await productService.getHomepageSections();

    expect(sections.banners.length).toBe(1);
    expect(sections.categories.length).toBe(1);
    expect(sections.featuredProducts.length).toBe(1);
    expect(sections.bestSellers.length).toBe(1);
    expect(sections.newArrivals.length).toBe(1);
    expect(sections.settings?.storeName).toBe("Minimart Sonloc");
  });

  it("should return search suggestions for keyword with 2+ characters", async () => {
    const suggestions = await productService.getSearchSuggestions("chao");

    expect(suggestions.length).toBe(1);
    expect(suggestions[0].name).toBe("Chảo chống dính 28cm");
    expect(suggestions[0].effectivePrice).toBe(200000);
  });

  it("should return empty search suggestions if keyword is less than 2 characters", async () => {
    const suggestions = await productService.getSearchSuggestions("c");

    expect(suggestions).toEqual([]);
    expect(mockProductRepo.findSearchSuggestions).not.toHaveBeenCalled();
  });
});
