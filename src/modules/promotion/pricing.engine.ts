import { formatVnd } from "@/shared/format";
import type {
  PromotionWithTargets,
  EffectivePriceResult,
  CouponValidationResult,
  OrderPricingItemInput,
  OrderPricingResult,
  Promotion,
} from "./types";

/**
 * Pure Pricing Engine for Minimart Sonloc.
 * Implements non-compounding discount rules defined in docs/architecture.md §6.5
 */

interface CalculateEffectivePriceParams {
  price: number;
  salePrice?: number | null;
  productId?: string;
  categoryId?: string;
  activePromotions?: PromotionWithTargets[];
  now?: Date;
}

/**
 * Tính giá hiệu lực (Effective Price) cho 1 biến thể sản phẩm.
 * Quy tắc:
 * 1. Giá gốc: price
 * 2. Giá sale riêng của biến thể: salePrice (nếu có)
 * 3. Giá theo các chương trình KM áp dụng tự động cho sản phẩm/danh mục
 * 4. Giá hiệu lực là giá THẤP NHẤT trong các mức trên (Không cộng dồn)
 */
export function calculateEffectivePrice(
  params: CalculateEffectivePriceParams
): EffectivePriceResult {
  const { price, salePrice, productId, categoryId, activePromotions = [], now = new Date() } = params;
  const basePrice = Math.max(0, price);

  let bestPrice = basePrice;
  let appliedPromoName: string | null = null;
  let appliedPromoId: string | null = null;

  // 1. Kiểm tra salePrice riêng của biến thể
  if (salePrice !== null && salePrice !== undefined && salePrice > 0 && salePrice < bestPrice) {
    bestPrice = salePrice;
    appliedPromoName = "Giá khuyến mãi";
  }

  // 2. Duyệt qua các chương trình khuyến mãi tự động (không có couponCode)
  for (const promo of activePromotions) {
    // Chỉ xét promo đang bật, trong thời hạn và không yêu cầu nhập mã voucher
    if (!promo.isActive) continue;
    if (now < new Date(promo.startAt) || now > new Date(promo.endAt)) continue;
    if (promo.couponCode) continue; // Coupon voucher chỉ áp dụng ở bước thanh toán

    let isMatch = false;

    if (promo.scope === "PRODUCT" && productId) {
      isMatch = promo.targets.some((t) => t.productId === productId);
    } else if (promo.scope === "CATEGORY" && categoryId) {
      isMatch = promo.targets.some((t) => t.categoryId === categoryId);
    } else if (promo.scope === "ORDER") {
      // ORDER promo không áp trực tiếp lên từng item
      isMatch = false;
    }

    if (isMatch) {
      let promoCalculatedPrice = basePrice;
      if (promo.discountType === "PERCENT") {
        promoCalculatedPrice = Math.round((basePrice * (100 - promo.discountValue)) / 100);
      } else if (promo.discountType === "FIXED") {
        promoCalculatedPrice = Math.max(0, basePrice - promo.discountValue);
      }

      if (promoCalculatedPrice < bestPrice) {
        bestPrice = promoCalculatedPrice;
        appliedPromoName = promo.name;
        appliedPromoId = promo.id;
      }
    }
  }

  const isDiscounted = bestPrice < basePrice;
  const discountPercentage = isDiscounted
    ? Math.round(((basePrice - bestPrice) / basePrice) * 100)
    : 0;

  return {
    basePrice,
    effectivePrice: bestPrice,
    isDiscounted,
    discountPercentage,
    appliedPromotionName: appliedPromoName,
    appliedPromotionId: appliedPromoId,
  };
}

interface ValidateCouponParams {
  couponCode: string;
  subtotal: number;
  couponPromotion?: Promotion | null;
  now?: Date;
}

/**
 * Kiểm tra tính hợp lệ của mã giảm giá (Coupon Voucher)
 */
export function validateCoupon(params: ValidateCouponParams): CouponValidationResult {
  const { couponPromotion, subtotal, now = new Date() } = params;

  if (!couponPromotion) {
    return {
      isValid: false,
      discountAmount: 0,
      message: "Mã giảm giá không tồn tại hoặc đã bị xóa.",
    };
  }

  if (!couponPromotion.isActive) {
    return {
      isValid: false,
      discountAmount: 0,
      message: "Mã giảm giá hiện đang tạm ngừng áp dụng.",
      promotion: couponPromotion,
    };
  }

  if (now < new Date(couponPromotion.startAt)) {
    return {
      isValid: false,
      discountAmount: 0,
      message: "Chương trình giảm giá chưa bắt đầu.",
      promotion: couponPromotion,
    };
  }

  if (now > new Date(couponPromotion.endAt)) {
    return {
      isValid: false,
      discountAmount: 0,
      message: "Mã giảm giá đã hết hạn sử dụng.",
      promotion: couponPromotion,
    };
  }

  if (couponPromotion.maxUses !== null && couponPromotion.usedCount >= couponPromotion.maxUses) {
    return {
      isValid: false,
      discountAmount: 0,
      message: "Mã giảm giá đã hết lượt sử dụng.",
      promotion: couponPromotion,
    };
  }

  if (couponPromotion.minOrderValue !== null && subtotal < couponPromotion.minOrderValue) {
    return {
      isValid: false,
      discountAmount: 0,
      message: `Đơn hàng tối thiểu ${formatVnd(
        couponPromotion.minOrderValue
      )} để áp dụng mã này (hiện tại: ${formatVnd(subtotal)}).`,
      promotion: couponPromotion,
    };
  }

  // Tính số tiền giảm
  let calculatedDiscount = 0;
  if (couponPromotion.discountType === "PERCENT") {
    calculatedDiscount = Math.round((subtotal * couponPromotion.discountValue) / 100);
  } else if (couponPromotion.discountType === "FIXED") {
    calculatedDiscount = couponPromotion.discountValue;
  }

  // Số tiền giảm không bao giờ vượt quá tổng tiền hàng
  const discountAmount = Math.min(subtotal, Math.max(0, calculatedDiscount));

  return {
    isValid: true,
    discountAmount,
    message: `Áp dụng thành công mã ${couponPromotion.couponCode}!`,
    promotion: couponPromotion,
  };
}

interface CalculateOrderPricingParams {
  items: OrderPricingItemInput[];
  activePromotions?: PromotionWithTargets[];
  couponPromotion?: Promotion | null;
  shippingFee: number;
  freeShippingThreshold: number;
  now?: Date;
}

/**
 * Tính toán toàn bộ chi phí đơn hàng: từng item, tạm tính, mã giảm giá, phí ship và tổng cộng.
 */
export function calculateOrderPricing(
  params: CalculateOrderPricingParams
): OrderPricingResult {
  const {
    items,
    activePromotions = [],
    couponPromotion,
    shippingFee = 30000,
    freeShippingThreshold = 500000,
    now = new Date(),
  } = params;

  let subtotal = 0;

  const processedItems = items.map((item) => {
    const effective = calculateEffectivePrice({
      price: item.price,
      salePrice: item.salePrice,
      productId: item.productId,
      categoryId: item.categoryId,
      activePromotions,
      now,
    });

    const unitPrice = effective.basePrice;
    const effectivePrice = effective.effectivePrice;
    const lineTotal = effectivePrice * item.quantity;

    subtotal += lineTotal;

    return {
      ...item,
      unitPrice,
      effectivePrice,
      lineTotal,
      isDiscounted: effective.isDiscounted,
      discountPercentage: effective.discountPercentage,
      appliedPromotionName: effective.appliedPromotionName,
    };
  });

  // Validate coupon nếu có
  let discountAmount = 0;
  let couponMessage: string | null = null;

  if (couponPromotion) {
    const couponValidation = validateCoupon({
      couponCode: couponPromotion.couponCode || "",
      subtotal,
      couponPromotion,
      now,
    });

    if (couponValidation.isValid) {
      discountAmount = couponValidation.discountAmount;
      couponMessage = couponValidation.message || null;
    } else {
      couponMessage = couponValidation.message || null;
    }
  }

  // Phí vận chuyển
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const finalShippingFee = isFreeShipping ? 0 : shippingFee;
  const amountNeededForFreeShipping = isFreeShipping
    ? 0
    : Math.max(0, freeShippingThreshold - subtotal);

  const total = Math.max(0, subtotal - discountAmount) + finalShippingFee;

  return {
    items: processedItems,
    subtotal,
    discountAmount,
    shippingFee: finalShippingFee,
    isFreeShipping,
    amountNeededForFreeShipping,
    total,
    couponCode: couponPromotion?.couponCode || null,
    couponMessage,
  };
}
