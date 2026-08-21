import { productRepository, ProductRepository, type ProductWithRelations } from "./product.repository";
import { categoryRepository, CategoryRepository } from "./category.repository";
import { bannerRepository, BannerRepository } from "./banner.repository";
import { promotionRepository, PromotionRepository } from "../promotion/promotion.repository";
import { settingsRepository, SettingsRepository } from "../settings/repository";
import { calculateEffectivePrice } from "../promotion/pricing.engine";
import { productSchema, type ProductInput, type ProductListFilter, type StorefrontProductFilter } from "./schema";
import { toSlug, removeVietnameseTones } from "@/shared/vietnamese";
import { runInTransaction } from "@/lib/transaction";
import type { Banner, Category, StoreSettings, ProductVariant } from "@prisma/client";
import type { PromotionWithTargets } from "../promotion/types";
import {
  ForbiddenError,
  ValidationError,
  BusinessRuleError,
  NotFoundError,
} from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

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

export class ProductService {
  constructor(
    private readonly repo: ProductRepository = productRepository,
    private readonly catRepo: CategoryRepository = categoryRepository,
    private readonly bannerRepo: BannerRepository = bannerRepository,
    private readonly promoRepo: PromotionRepository = promotionRepository,
    private readonly settingsRepo: SettingsRepository = settingsRepository
  ) {}

  /**
   * Lấy danh sách sản phẩm với bộ lọc & phân trang
   */
  async getProducts(actor: CurrentActor, filter: ProductListFilter = {}) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xem danh sách sản phẩm.");
    }

    const searchNormalized = filter.search
      ? removeVietnameseTones(filter.search).toLowerCase().trim()
      : undefined;

    return this.repo.findProducts({
      ...filter,
      search: searchNormalized,
    });
  }

  /**
   * Lấy chi tiết sản phẩm theo ID
   */
  async getProductById(id: string) {
    const product = await this.repo.findById(id);
    if (!product) {
      throw new NotFoundError("Không tìm thấy sản phẩm yêu cầu.");
    }
    return product;
  }

  /**
   * Tạo sản phẩm mới
   */
  async createProduct(actor: CurrentActor, input: ProductInput) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền tạo sản phẩm mới.");
    }

    const validated = productSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu sản phẩm không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const category = await this.catRepo.findById(validated.data.categoryId);
    if (!category) {
      throw new BusinessRuleError("Danh mục được chọn không tồn tại.", "CATEGORY_NOT_FOUND");
    }

    // Chuẩn bị biến thể & tính toán giá/kho
    let variantsToCreate: Array<{
      optionValue?: string | null;
      price: number;
      salePrice?: number | null;
      stockQty: number;
      isDefault: boolean;
    }> = [];

    if (validated.data.hasVariants && validated.data.variants && validated.data.variants.length > 0) {
      if (!validated.data.variantAttributeName) {
        throw new ValidationError("Vui lòng nhập tên thuộc tính biến thể (ví dụ: Dung tích, Kích thước).");
      }
      variantsToCreate = validated.data.variants.map((v) => ({
        optionValue: v.optionValue || null,
        price: v.price,
        salePrice: v.salePrice || null,
        stockQty: v.stockQty,
        isDefault: false,
      }));
    } else {
      // Sản phẩm đơn không biến thể
      const basePrice = validated.data.price ?? 0;
      const baseSalePrice = validated.data.salePrice ?? null;
      const baseStock = validated.data.stockQty ?? 0;

      variantsToCreate = [
        {
          optionValue: null,
          price: basePrice,
          salePrice: baseSalePrice,
          stockQty: baseStock,
          isDefault: true,
        },
      ];
    }

    const minPrice = Math.min(...variantsToCreate.map((v) => v.salePrice && v.salePrice > 0 ? v.salePrice : v.price));
    const totalStock = variantsToCreate.reduce((sum, v) => sum + v.stockQty, 0);

    const nameNormalized = removeVietnameseTones(validated.data.name).toLowerCase().trim();
    const baseSlug = toSlug(validated.data.name);
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await this.repo.findBySlug(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    return runInTransaction(async (tx) => {
      return this.repo.createProduct(
        {
          name: validated.data.name,
          nameNormalized,
          slug: uniqueSlug,
          categoryId: validated.data.categoryId,
          description: validated.data.description,
          specs: validated.data.specs,
          isVisible: validated.data.isVisible,
          variantAttributeName: validated.data.hasVariants ? validated.data.variantAttributeName : null,
          minPrice,
          totalStock,
          variants: variantsToCreate,
          images: validated.data.images.map((img, idx) => ({
            url: img.url,
            sortOrder: img.sortOrder ?? idx,
          })),
        },
        tx
      );
    });
  }

  /**
   * Cập nhật sản phẩm
   */
  async updateProduct(actor: CurrentActor, id: string, input: ProductInput) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền chỉnh sửa sản phẩm.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy sản phẩm cần cập nhật.");
    }

    const validated = productSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu sản phẩm không hợp lệ.";
      throw new ValidationError(firstError);
    }

    let variantsToUpdate: Array<{
      id?: string;
      optionValue?: string | null;
      price: number;
      salePrice?: number | null;
      stockQty: number;
      isDefault: boolean;
    }> = [];

    if (validated.data.hasVariants && validated.data.variants && validated.data.variants.length > 0) {
      if (!validated.data.variantAttributeName) {
        throw new ValidationError("Vui lòng nhập tên thuộc tính biến thể.");
      }
      variantsToUpdate = validated.data.variants.map((v) => ({
        id: v.id,
        optionValue: v.optionValue || null,
        price: v.price,
        salePrice: v.salePrice || null,
        stockQty: v.stockQty,
        isDefault: false,
      }));
    } else {
      const basePrice = validated.data.price ?? 0;
      const baseSalePrice = validated.data.salePrice ?? null;
      const baseStock = validated.data.stockQty ?? 0;

      // Tìm default variant cũ nếu có
      const oldDefault = existing.variants.find((v) => v.isDefault);

      variantsToUpdate = [
        {
          id: oldDefault?.id,
          optionValue: null,
          price: basePrice,
          salePrice: baseSalePrice,
          stockQty: baseStock,
          isDefault: true,
        },
      ];
    }

    const minPrice = Math.min(...variantsToUpdate.map((v) => v.salePrice && v.salePrice > 0 ? v.salePrice : v.price));
    const totalStock = variantsToUpdate.reduce((sum, v) => sum + v.stockQty, 0);

    const nameNormalized = removeVietnameseTones(validated.data.name).toLowerCase().trim();
    let slug = existing.slug;
    if (validated.data.name !== existing.name) {
      const baseSlug = toSlug(validated.data.name);
      let candidate = baseSlug;
      let counter = 1;
      while (true) {
        const existingWithSlug = await this.repo.findBySlug(candidate);
        if (!existingWithSlug || existingWithSlug.id === id) {
          slug = candidate;
          break;
        }
        candidate = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    return runInTransaction(async (tx) => {
      return this.repo.updateProduct(
        id,
        {
          name: validated.data.name,
          nameNormalized,
          slug,
          categoryId: validated.data.categoryId,
          description: validated.data.description,
          specs: validated.data.specs,
          isVisible: validated.data.isVisible,
          variantAttributeName: validated.data.hasVariants ? validated.data.variantAttributeName : null,
          minPrice,
          totalStock,
          variants: variantsToUpdate,
          images: validated.data.images.map((img, idx) => ({
            url: img.url,
            sortOrder: img.sortOrder ?? idx,
          })),
        },
        tx
      );
    });
  }

  /**
   * Toggle ẩn/hiện sản phẩm
   */
  async toggleVisibility(actor: CurrentActor, id: string, isVisible: boolean) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền thay đổi trạng thái sản phẩm.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy sản phẩm.");
    }

    return this.repo.toggleVisibility(id, isVisible);
  }

  /**
   * Xóa sản phẩm
   */
  async deleteProduct(actor: CurrentActor, id: string) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xóa sản phẩm.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy sản phẩm.");
    }

    return this.repo.deleteProduct(id);
  }

  // ====================================================
  // Storefront Public Methods
  // ====================================================

  /**
   * Chuyển đổi ProductWithRelations thành StorefrontProductItem kèm giá hiệu lực & nhãn tồn kho
   */
  private processProductItem(
    product: ProductWithRelations,
    activePromotions: PromotionWithTargets[],
    lowStockThreshold: number = 5,
    now: Date = new Date()
  ): StorefrontProductItem {
    const defaultOrLowest = product.variants.find((v) => v.isDefault) || product.variants[0];
    const basePrice = defaultOrLowest?.price ?? product.minPrice;
    const salePrice = defaultOrLowest?.salePrice ?? null;

    const pricing = calculateEffectivePrice({
      price: basePrice,
      salePrice,
      productId: product.id,
      categoryId: product.categoryId,
      activePromotions,
      now,
    });

    let stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" = "IN_STOCK";
    let stockLabel = "Còn hàng";

    if (product.totalStock <= 0) {
      stockStatus = "OUT_OF_STOCK";
      stockLabel = "Hết hàng";
    } else if (product.totalStock <= lowStockThreshold) {
      stockStatus = "LOW_STOCK";
      stockLabel = `Sắp hết hàng · còn ${product.totalStock}`;
    }

    const primaryImage = product.images[0]?.url || "";

    return {
      ...product,
      basePrice: pricing.basePrice,
      effectivePrice: pricing.effectivePrice,
      isDiscounted: pricing.isDiscounted,
      discountPercentage: pricing.discountPercentage,
      appliedPromotionName: pricing.appliedPromotionName || null,
      stockStatus,
      stockLabel,
      primaryImage,
    };
  }

  /**
   * Lấy danh sách sản phẩm cho Storefront (kèm tính giá hiệu lực)
   */
  async getStorefrontProducts(
    filter: StorefrontProductFilter = {},
    now: Date = new Date()
  ): Promise<{
    items: StorefrontProductItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const searchNormalized = filter.search
      ? removeVietnameseTones(filter.search).toLowerCase().trim()
      : undefined;

    const [activePromos, settings, result] = await Promise.all([
      this.promoRepo.findActivePromotionsForPricing(now),
      this.settingsRepo.getStoreSettings(),
      this.repo.findStorefrontProducts({
        ...filter,
        search: searchNormalized,
      }),
    ]);

    const lowStockThreshold = settings?.lowStockThreshold ?? 5;

    const items: StorefrontProductItem[] = result.items.map((prod) =>
      this.processProductItem(prod, activePromos, lowStockThreshold, now)
    );

    return {
      items,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    };
  }

  /**
   * Lấy chi tiết sản phẩm cho trang PDP (kèm tính giá hiệu lực cho từng biến thể)
   */
  async getStorefrontProductBySlug(
    slug: string,
    now: Date = new Date()
  ): Promise<StorefrontProductDetail> {
    const [product, activePromos, settings] = await Promise.all([
      this.repo.findStorefrontProductBySlug(slug),
      this.promoRepo.findActivePromotionsForPricing(now),
      this.settingsRepo.getStoreSettings(),
    ]);

    if (!product) {
      throw new NotFoundError("Không tìm thấy sản phẩm yêu cầu.");
    }

    const lowStockThreshold = settings?.lowStockThreshold ?? 5;
    const processedMain = this.processProductItem(product, activePromos, lowStockThreshold, now);

    // Tính giá hiệu lực cho từng biến thể
    const processedVariants: ProcessedVariant[] = product.variants.map((v) => {
      const vPricing = calculateEffectivePrice({
        price: v.price,
        salePrice: v.salePrice,
        productId: product.id,
        categoryId: product.categoryId,
        activePromotions: activePromos,
        now,
      });

      let vStockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" = "IN_STOCK";
      let vStockLabel = "Còn hàng";

      if (v.stockQty <= 0) {
        vStockStatus = "OUT_OF_STOCK";
        vStockLabel = "Hết hàng";
      } else if (v.stockQty <= lowStockThreshold) {
        vStockStatus = "LOW_STOCK";
        vStockLabel = `Sắp hết hàng · còn ${v.stockQty}`;
      }

      return {
        ...v,
        basePrice: vPricing.basePrice,
        effectivePrice: vPricing.effectivePrice,
        isDiscounted: vPricing.isDiscounted,
        discountPercentage: vPricing.discountPercentage,
        appliedPromotionName: vPricing.appliedPromotionName || null,
        stockStatus: vStockStatus,
        stockLabel: vStockLabel,
      };
    });

    return {
      ...processedMain,
      variants: processedVariants,
    };
  }

  /**
   * Lấy dữ liệu 6 khu vực cho Trang chủ Storefront (RSC)
   */
  async getHomepageSections(now: Date = new Date()): Promise<{
    banners: Banner[];
    categories: Category[];
    featuredProducts: StorefrontProductItem[];
    bestSellers: StorefrontProductItem[];
    newArrivals: StorefrontProductItem[];
    settings: StoreSettings | null;
  }> {
    const [banners, categories, activePromos, settings, featuredRaw, bestSellersRaw, newArrivalsRaw] =
      await Promise.all([
        this.bannerRepo.findActiveBanners(now),
        this.catRepo.findVisibleCategories(),
        this.promoRepo.findActivePromotionsForPricing(now),
        this.settingsRepo.getStoreSettings(),
        this.repo.findFeaturedProducts(8),
        this.repo.findBestSellers(8),
        this.repo.findNewArrivals(8),
      ]);

    const lowStockThreshold = settings?.lowStockThreshold ?? 5;

    const featuredProducts: StorefrontProductItem[] = featuredRaw.map((p) =>
      this.processProductItem(p, activePromos, lowStockThreshold, now)
    );
    const bestSellers: StorefrontProductItem[] = bestSellersRaw.map((p) =>
      this.processProductItem(p, activePromos, lowStockThreshold, now)
    );
    const newArrivals: StorefrontProductItem[] = newArrivalsRaw.map((p) =>
      this.processProductItem(p, activePromos, lowStockThreshold, now)
    );

    return {
      banners,
      categories,
      featuredProducts,
      bestSellers,
      newArrivals,
      settings,
    };
  }

  /**
   * Gợi ý tìm kiếm nhanh autocomplete (tối đa 8 kết quả)
   */
  async getSearchSuggestions(keyword: string, now: Date = new Date()) {
    const rawKeyword = keyword.trim();
    if (rawKeyword.length < 2) return [];

    const normalized = removeVietnameseTones(rawKeyword).toLowerCase();

    const [results, activePromos] = await Promise.all([
      this.repo.findSearchSuggestions(normalized, 8),
      this.promoRepo.findActivePromotionsForPricing(now),
    ]);

    return results.map((p) => {
      const defaultVariant = p.variants.find((v) => v.isDefault) || p.variants[0];
      const basePrice = defaultVariant?.price ?? p.minPrice;
      const salePrice = defaultVariant?.salePrice ?? null;

      const pricing = calculateEffectivePrice({
        price: basePrice,
        salePrice,
        productId: p.id,
        categoryId: p.categoryId,
        activePromotions: activePromos,
        now,
      });

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryName: p.category.name,
        imageUrl: p.images[0]?.url || "",
        minPrice: pricing.basePrice,
        effectivePrice: pricing.effectivePrice,
        isDiscounted: pricing.isDiscounted,
        discountPercentage: pricing.discountPercentage,
        totalStock: p.totalStock,
      };
    });
  }

  /**
   * Lấy sản phẩm liên quan cùng danh mục
   */
  async getRelatedProducts(
    productId: string,
    categoryId: string,
    limit: number = 4,
    now: Date = new Date()
  ): Promise<StorefrontProductItem[]> {
    const [relatedRaw, activePromos, settings] = await Promise.all([
      this.repo.findRelatedProducts(productId, categoryId, limit),
      this.promoRepo.findActivePromotionsForPricing(now),
      this.settingsRepo.getStoreSettings(),
    ]);

    const lowStockThreshold = settings?.lowStockThreshold ?? 5;

    return relatedRaw.map((p) =>
      this.processProductItem(p, activePromos, lowStockThreshold, now)
    );
  }
}

export const productService = new ProductService();
