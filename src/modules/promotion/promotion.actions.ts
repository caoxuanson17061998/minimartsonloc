"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCurrentActor } from "@/lib/actor";
import { checkRateLimit } from "@/lib/rate-limit";
import { promotionService } from "./promotion.service";
import type {
  CreatePromotionInput,
  UpdatePromotionInput,
  ValidateCouponInput,
} from "./schema";
import type {
  PromotionItemDTO,
  PromotionStatsDTO,
  CouponValidationResult,
  PromotionFilterParams,
} from "./types";

export type ActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

/**
 * Server Action: Lấy danh sách khuyến mãi
 */
export async function getPromotionsAction(
  filter: PromotionFilterParams = {}
): Promise<
  ActionResponse<{
    items: PromotionItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>
> {
  try {
    const actor = await getCurrentActor();
    const result = await promotionService.getPromotionList(actor, filter);
    return { success: true, data: result };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể tải danh sách khuyến mãi.") };
  }
}

/**
 * Server Action: Lấy thống kê khuyến mãi
 */
export async function getPromotionStatsAction(): Promise<ActionResponse<PromotionStatsDTO>> {
  try {
    const actor = await getCurrentActor();
    const stats = await promotionService.getPromotionStats(actor);
    return { success: true, data: stats };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể tải thống kê khuyến mãi.") };
  }
}

/**
 * Server Action: Tạo mới khuyến mãi
 */
export async function createPromotionAction(
  input: CreatePromotionInput
): Promise<ActionResponse<PromotionItemDTO>> {
  try {
    const actor = await getCurrentActor();
    const created = await promotionService.createPromotion(actor, input);
    revalidatePath("/admin/khuyen-mai");
    return { success: true, data: created };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể tạo chương trình khuyến mãi.") };
  }
}

/**
 * Server Action: Cập nhật khuyến mãi
 */
export async function updatePromotionAction(
  id: string,
  input: UpdatePromotionInput
): Promise<ActionResponse<PromotionItemDTO>> {
  try {
    const actor = await getCurrentActor();
    const updated = await promotionService.updatePromotion(actor, id, input);
    revalidatePath("/admin/khuyen-mai");
    revalidatePath(`/admin/khuyen-mai/${id}`);
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể cập nhật chương trình khuyến mãi.") };
  }
}

/**
 * Server Action: Xóa khuyến mãi
 */
export async function deletePromotionAction(id: string): Promise<ActionResponse<{ id: string }>> {
  try {
    const actor = await getCurrentActor();
    const result = await promotionService.deletePromotion(actor, id);
    revalidatePath("/admin/khuyen-mai");
    return { success: true, data: result };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể xóa chương trình khuyến mãi.") };
  }
}

/**
 * Server Action: Bật/Tắt kích hoạt khuyến mãi 1 chạm
 */
export async function togglePromotionActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResponse<PromotionItemDTO>> {
  try {
    const actor = await getCurrentActor();
    const updated = await promotionService.toggleActive(actor, id, isActive);
    revalidatePath("/admin/khuyen-mai");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể cập nhật trạng thái khuyến mãi.") };
  }
}

/**
 * Server Action: Xác thực mã giảm giá (dùng ở Giỏ hàng & Checkout)
 */
export async function validateCouponAction(
  input: ValidateCouponInput
): Promise<ActionResponse<CouponValidationResult>> {
  try {
    const headersList = await headers();
    const clientIp = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    const rateLimitRes = checkRateLimit(`coupon_${clientIp}`, {
      limit: 20,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      return {
        success: false,
        error: "Bạn đã thử quá nhiều lần. Vui lòng đợi 1 phút.",
      };
    }

    const result = await promotionService.validateCoupon(input);
    return { success: true, data: result };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Không thể xác thực mã giảm giá.") };
  }
}
