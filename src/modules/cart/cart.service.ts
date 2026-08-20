import { cartRepository, CartRepository } from "./cart.repository";
import { promotionRepository, PromotionRepository } from "@/modules/promotion/promotion.repository";
import { calculateEffectivePrice } from "@/modules/promotion/pricing.engine";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { CartItemInput, ValidatedCart, ValidatedCartItem } from "./types";

export class CartService {
  constructor(
    private readonly repo: CartRepository = cartRepository,
    private readonly promoRepo: PromotionRepository = promotionRepository
  ) {}

  /**
   * Xác thực danh sách sản phẩm trong giỏ hàng client với dữ liệu thời gian thực từ database.
   * Xử lý 4 tình huống:
   * 1. Biến thể bị xóa / Sản phẩm bị ẩn / Danh mục bị ẩn -> isAvailable = false
   * 2. Hết hàng (stockQty = 0) -> isAvailable = false
   * 3. Tồn kho không đủ (stockQty < quantity) -> tự động hạ quantity = stockQty kèm ghi chú
   * 4. Giá cập nhật theo Pricing Engine (Effective price thấp nhất giữa giá gốc, sale riêng & KM tự động)
   */
  async validateCart(
    items: CartItemInput[],
    tx?: PrismaTransactionClient,
    now: Date = new Date()
  ): Promise<ValidatedCart> {
    if (!items || items.length === 0) {
      return {
        items: [],
        subtotal: 0,
        hasUnavailableItems: false,
      };
    }

    const variantIds = Array.from(new Set(items.map((i) => i.variantId)));

    const [variants, activePromotions] = await Promise.all([
      this.repo.findVariantsForCart(variantIds, tx),
      this.promoRepo.findActivePromotionsForPricing(now, tx),
    ]);

    const variantMap = new Map(variants.map((v) => [v.id, v]));

    let subtotal = 0;
    let hasUnavailable = false;

    const validatedItems: ValidatedCartItem[] = [];

    for (const item of items) {
      const variant = variantMap.get(item.variantId);

      if (!variant) {
        hasUnavailable = true;
        validatedItems.push({
          variantId: item.variantId,
          productId: "",
          productName: "Sản phẩm không còn tồn tại",
          variantLabel: null,
          imageUrl: null,
          price: 0,
          salePrice: null,
          effectivePrice: 0,
          quantity: item.quantity,
          stockQty: 0,
          isAvailable: false,
          unavailableReason: "Sản phẩm không còn tồn tại hoặc đã bị xóa",
        });
        continue;
      }

      const product = variant.product;
      const isVisible = product.isVisible && (!product.category || product.category.isVisible);

      if (!isVisible) {
        hasUnavailable = true;
        validatedItems.push({
          variantId: variant.id,
          productId: product.id,
          productName: product.name,
          variantLabel: variant.optionValue || null,
          imageUrl: product.images[0]?.url || null,
          price: variant.price,
          salePrice: variant.salePrice,
          effectivePrice: 0,
          quantity: item.quantity,
          stockQty: variant.stockQty,
          isAvailable: false,
          unavailableReason: "Sản phẩm hiện đang tạm ngừng kinh doanh",
        });
        continue;
      }

      if (variant.stockQty <= 0) {
        hasUnavailable = true;
        validatedItems.push({
          variantId: variant.id,
          productId: product.id,
          productName: product.name,
          variantLabel: variant.optionValue || null,
          imageUrl: product.images[0]?.url || null,
          price: variant.price,
          salePrice: variant.salePrice,
          effectivePrice: 0,
          quantity: item.quantity,
          stockQty: 0,
          isAvailable: false,
          unavailableReason: "Sản phẩm hiện đã hết hàng",
        });
        continue;
      }

      // Tính giá hiệu lực
      const priceResult = calculateEffectivePrice({
        price: variant.price,
        salePrice: variant.salePrice,
        productId: product.id,
        categoryId: product.categoryId,
        activePromotions,
        now,
      });

      // Kiểm tra số lượng tồn kho
      let finalQuantity = item.quantity;
      let unavailableReason: string | undefined;

      if (item.quantity > variant.stockQty) {
        finalQuantity = variant.stockQty;
        unavailableReason = `Số lượng đã tự động giảm từ ${item.quantity} xuống ${variant.stockQty} do số lượng trong kho chỉ còn lại ${variant.stockQty} sản phẩm.`;
      }

      const lineTotal = priceResult.effectivePrice * finalQuantity;
      subtotal += lineTotal;

      validatedItems.push({
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        variantLabel: variant.optionValue || null,
        imageUrl: product.images[0]?.url || null,
        price: variant.price,
        salePrice: variant.salePrice,
        effectivePrice: priceResult.effectivePrice,
        quantity: finalQuantity,
        stockQty: variant.stockQty,
        isAvailable: true,
        unavailableReason,
      });
    }

    return {
      items: validatedItems,
      subtotal,
      hasUnavailableItems: hasUnavailable,
    };
  }
}

export const cartService = new CartService();
