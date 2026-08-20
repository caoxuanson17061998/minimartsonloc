import { promotionRepository, PromotionRepository } from "./promotion.repository";
import {
  createPromotionSchema,
  updatePromotionSchema,
  validateCouponSchema,
  type CreatePromotionInput,
  type UpdatePromotionInput,
  type ValidateCouponInput,
} from "./schema";
import { validateCoupon as engineValidateCoupon } from "./pricing.engine";
import { runInTransaction } from "@/lib/transaction";
import { hasPermission, CAPABILITIES } from "@/shared/permissions";
import { ForbiddenError, NotFoundError, ValidationError, BusinessRuleError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";
import type {
  PromotionFilterParams,
  PromotionItemDTO,
  PromotionStatsDTO,
  PromotionDerivedStatus,
  PromotionWithTargets,
  CouponValidationResult,
} from "./types";

export function computeDerivedStatus(
  startAt: Date,
  endAt: Date,
  isActive: boolean,
  maxUses: number | null,
  usedCount: number,
  now: Date = new Date()
): PromotionDerivedStatus {
  if (!isActive) {
    return "EXPIRED";
  }
  if (now < new Date(startAt)) {
    return "UPCOMING";
  }
  if (now > new Date(endAt)) {
    return "EXPIRED";
  }
  if (maxUses !== null && usedCount >= maxUses) {
    return "EXPIRED";
  }
  return "ACTIVE";
}

export function toPromotionDTO(p: PromotionWithTargets, now: Date = new Date()): PromotionItemDTO {
  const derivedStatus = computeDerivedStatus(
    p.startAt,
    p.endAt,
    p.isActive,
    p.maxUses,
    p.usedCount,
    now
  );

  const targetProductIds: string[] = [];
  const targetCategoryIds: string[] = [];
  const targetLabels: string[] = [];

  if (p.scope === "ORDER") {
    targetLabels.push("Toàn bộ đơn hàng");
  } else if (p.scope === "CATEGORY") {
    p.targets.forEach((t) => {
      if (t.categoryId) {
        targetCategoryIds.push(t.categoryId);
        if (t.category?.name) {
          targetLabels.push(`DM: ${t.category.name}`);
        }
      }
    });
  } else if (p.scope === "PRODUCT") {
    p.targets.forEach((t) => {
      if (t.productId) {
        targetProductIds.push(t.productId);
        if (t.product?.name) {
          targetLabels.push(t.product.name);
        }
      }
    });
  }

  return {
    id: p.id,
    name: p.name,
    discountType: p.discountType,
    discountValue: p.discountValue,
    scope: p.scope,
    couponCode: p.couponCode,
    minOrderValue: p.minOrderValue,
    maxUses: p.maxUses,
    usedCount: p.usedCount,
    startAt: p.startAt,
    endAt: p.endAt,
    isActive: p.isActive,
    derivedStatus,
    targetProductIds,
    targetCategoryIds,
    targetLabels,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export class PromotionService {
  constructor(private readonly repo: PromotionRepository = promotionRepository) {}

  /**
   * Lấy danh sách khuyến mãi theo bộ lọc
   */
  async getPromotionList(
    actor: CurrentActor,
    filter: PromotionFilterParams = {}
  ): Promise<{
    items: PromotionItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền quản lý khuyến mãi.");
    }

    const result = await this.repo.findPromotions(filter);
    const now = new Date();

    const items = result.items.map((item) => toPromotionDTO(item, now));

    return {
      items,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    };
  }

  /**
   * Thống kê tổng quan khuyến mãi
   */
  async getPromotionStats(actor: CurrentActor): Promise<PromotionStatsDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem thống kê khuyến mãi.");
    }

    return this.repo.getPromotionStats();
  }

  /**
   * Lấy chi tiết khuyến mãi theo ID
   */
  async getPromotionById(actor: CurrentActor, id: string): Promise<PromotionItemDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem khuyến mãi.");
    }

    const promotion = await this.repo.findById(id);
    if (!promotion) {
      throw new NotFoundError("Không tìm thấy chương trình khuyến mãi.");
    }

    return toPromotionDTO(promotion);
  }

  /**
   * Tạo mới chương trình khuyến mãi
   */
  async createPromotion(
    actor: CurrentActor,
    input: CreatePromotionInput
  ): Promise<PromotionItemDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền tạo khuyến mãi.");
    }

    const validated = createPromotionSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu khuyến mãi không hợp lệ.";
      throw new ValidationError(firstError);
    }

    // Kiểm tra trùng mã coupon
    if (validated.data.couponCode) {
      const existing = await this.repo.findByCouponCode(validated.data.couponCode);
      if (existing) {
        throw new BusinessRuleError(`Mã voucher "${validated.data.couponCode}" đã tồn tại trên hệ thống.`);
      }
    }

    return runInTransaction(async (tx) => {
      const created = await this.repo.createPromotion(validated.data, tx);
      return toPromotionDTO(created);
    });
  }

  /**
   * Cập nhật chương trình khuyến mãi
   */
  async updatePromotion(
    actor: CurrentActor,
    id: string,
    input: UpdatePromotionInput
  ): Promise<PromotionItemDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền cập nhật khuyến mãi.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy chương trình khuyến mãi cần sửa.");
    }

    const validated = updatePromotionSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu khuyến mãi không hợp lệ.";
      throw new ValidationError(firstError);
    }

    // Kiểm tra trùng mã coupon nếu thay đổi
    if (validated.data.couponCode && validated.data.couponCode !== existing.couponCode) {
      const codeExisted = await this.repo.findByCouponCode(validated.data.couponCode);
      if (codeExisted && codeExisted.id !== id) {
        throw new BusinessRuleError(`Mã voucher "${validated.data.couponCode}" đã được sử dụng.`);
      }
    }

    return runInTransaction(async (tx) => {
      const updated = await this.repo.updatePromotion(id, validated.data, tx);
      return toPromotionDTO(updated);
    });
  }

  /**
   * Xóa chương trình khuyến mãi
   */
  async deletePromotion(actor: CurrentActor, id: string): Promise<{ id: string }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xóa khuyến mãi.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy chương trình khuyến mãi để xóa.");
    }

    return runInTransaction(async (tx) => {
      return this.repo.deletePromotion(id, tx);
    });
  }

  /**
   * Bật/tắt nhanh 1 chạm trạng thái isActive
   */
  async toggleActive(
    actor: CurrentActor,
    id: string,
    isActive: boolean
  ): Promise<PromotionItemDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền thay đổi trạng thái khuyến mãi.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy chương trình khuyến mãi.");
    }

    return runInTransaction(async (tx) => {
      const updated = await this.repo.toggleActive(id, isActive, tx);
      return toPromotionDTO(updated);
    });
  }

  /**
   * Xác thực mã giảm giá (Coupon Code) từ client hoặc Server Action
   */
  async validateCoupon(input: ValidateCouponInput): Promise<CouponValidationResult> {
    const validated = validateCouponSchema.safeParse(input);
    if (!validated.success) {
      return {
        isValid: false,
        discountAmount: 0,
        message: validated.error.errors[0]?.message || "Mã giảm giá không hợp lệ.",
      };
    }

    const promo = await this.repo.findByCouponCode(validated.data.couponCode);

    return engineValidateCoupon({
      couponCode: validated.data.couponCode,
      subtotal: validated.data.subtotal,
      couponPromotion: promo,
    });
  }

  /**
   * Lấy danh sách khuyến mãi tự động đang hoạt động (dùng cho Cart & Checkout calculation)
   */
  async getActivePromotionsForPricing(now: Date = new Date()): Promise<PromotionWithTargets[]> {
    return this.repo.findActivePromotionsForPricing(now);
  }
}

export const promotionService = new PromotionService();
