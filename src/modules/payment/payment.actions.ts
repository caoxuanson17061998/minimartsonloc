"use server";

import { paymentService } from "./payment.service";
import { orderService } from "@/modules/order/order.service";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import type { CreatePaymentQrResult } from "./types";
import type { OrderWithDetails } from "@/modules/order/types";

export async function getVietQrInfoAction(
  orderCode: string
): Promise<ActionResponse<CreatePaymentQrResult>> {
  try {
    const order = await orderService.getOrderByCode(orderCode);
    if (!order) {
      return { success: false, error: "Không tìm thấy đơn hàng." };
    }

    const qrData = paymentService.generateVietQr({
      code: order.code,
      total: order.total,
    });

    return {
      success: true,
      data: qrData,
    };
  } catch (error) {
    return handleActionError(error, "Không thể tạo thông tin VietQR.");
  }
}

export async function getPaymentStatusAction(
  orderCode: string
): Promise<ActionResponse<{ code: string; status: string; paymentStatus: string; isPaid: boolean }>> {
  try {
    const status = await paymentService.getPaymentStatus(orderCode);
    return {
      success: true,
      data: status,
    };
  } catch (error) {
    return handleActionError(error, "Không thể kiểm tra trạng thái thanh toán.");
  }
}

export async function switchToCodAction(
  orderCode: string
): Promise<ActionResponse<OrderWithDetails>> {
  try {
    const updated = await paymentService.switchToCod(orderCode);
    return {
      success: true,
      data: updated ?? undefined,
    };
  } catch (error) {
    return handleActionError(error, "Không thể đổi sang phương thức COD.");
  }
}


