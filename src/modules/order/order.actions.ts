"use server";

import { orderService } from "./order.service";
import { getCurrentActor } from "@/lib/actor";
import { revalidatePath } from "next/cache";
import { getClientIp } from "@/lib/client-ip";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import {
  createOrderSchema,
  updateOrderStatusSchema,
  trackOrderSchema,
  guestCancelOrderSchema,
  type CreateOrderInput,
  type UpdateOrderStatusInput,
  type TrackOrderInput,
  type GuestCancelOrderInput,
} from "./schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { promotionRepository } from "@/modules/promotion/promotion.repository";
import { validateCoupon } from "@/modules/promotion/pricing.engine";
import type { OrderWithDetails } from "./types";

export async function createOrderAction(
  input: CreateOrderInput
): Promise<ActionResponse<OrderWithDetails>> {
  try {
    const validated = createOrderSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Thông tin đặt hàng không hợp lệ.",
      };
    }

    const order = await orderService.createOrder(validated.data);
    revalidatePath("/admin/don-hang");
    return {
      success: true,
      data: order,
    };
  } catch (error) {
    return handleActionError(error, "Đã có lỗi xảy ra khi tạo đơn hàng.");
  }
}

export async function adminUpdateOrderStatusAction(
  input: UpdateOrderStatusInput
): Promise<ActionResponse<OrderWithDetails>> {
  try {
    const actor = await getCurrentActor();
    const validated = updateOrderStatusSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Dữ liệu không hợp lệ.",
      };
    }

    const order = await orderService.updateOrderStatus(actor, validated.data);

    revalidatePath("/admin/don-hang");
    revalidatePath(`/admin/don-hang/${input.orderId}`);
    revalidatePath("/admin/ton-kho");
    revalidatePath("/admin/khach-hang");
    revalidatePath("/admin");

    return {
      success: true,
      data: order,
    };
  } catch (error) {
    return handleActionError(error, "Không thể cập nhật trạng thái đơn hàng.");
  }
}

export async function trackGuestOrderAction(
  input: TrackOrderInput
): Promise<ActionResponse<OrderWithDetails>> {
  try {
    const validated = trackOrderSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Thông tin tra cứu không hợp lệ.",
      };
    }

    const clientIp = await getClientIp();
    const order = await orderService.trackGuestOrder(validated.data, clientIp);
    return {
      success: true,
      data: order,
    };
  } catch (error) {
    return handleActionError(error, "Không tìm thấy đơn hàng phù hợp.");
  }
}

export async function cancelGuestOrderAction(
  input: GuestCancelOrderInput
): Promise<ActionResponse<OrderWithDetails>> {
  try {
    const validated = guestCancelOrderSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Thông tin hủy đơn không hợp lệ.",
      };
    }

    const clientIp = await getClientIp();
    const order = await orderService.cancelGuestOrder(validated.data, clientIp);
    revalidatePath("/admin/don-hang");
    revalidatePath("/tra-cuu-don-hang");
    return {
      success: true,
      data: order,
    };
  } catch (error) {
    return handleActionError(error, "Không thể hủy đơn hàng.");
  }
}

export async function validateCouponAction(
  couponCode: string,
  subtotal: number
): Promise<{
  isValid: boolean;
  discountAmount: number;
  message?: string;
}> {
  try {
    const clientIp = await getClientIp();

    const rateLimitRes = checkRateLimit(`coupon_${clientIp}`, {
      limit: 20,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      return {
        isValid: false,
        discountAmount: 0,
        message: "Bạn đã thử quá nhiều lần. Vui lòng đợi 1 phút.",
      };
    }

    const code = couponCode.trim().toUpperCase();
    if (!code) {
      return { isValid: false, discountAmount: 0, message: "Vui lòng nhập mã giảm giá." };
    }

    const promo = await promotionRepository.findByCouponCode(code);
    if (!promo) {
      return { isValid: false, discountAmount: 0, message: "Mã giảm giá không tồn tại." };
    }

    const result = validateCoupon({
      couponCode: code,
      subtotal,
      couponPromotion: promo,
    });

    return {
      isValid: result.isValid,
      discountAmount: result.discountAmount,
      message: result.message,
    };
  } catch (error) {
    return {
      isValid: false,
      discountAmount: 0,
      message: error instanceof Error ? error.message : "Không thể kiểm tra mã giảm giá.",
    };
  }
}

