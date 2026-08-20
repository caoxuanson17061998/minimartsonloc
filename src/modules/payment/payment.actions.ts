"use server";

import { paymentService } from "./payment.service";
import { orderService } from "@/modules/order/order.service";

export async function getVietQrInfoAction(orderCode: string) {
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
      data: {
        ...qrData,
        order,
      },
    };
  } catch (error) {
    console.error("getVietQrInfoAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể tạo thông tin VietQR.",
    };
  }
}

export async function getPaymentStatusAction(orderCode: string) {
  try {
    const status = await paymentService.getPaymentStatus(orderCode);
    return {
      success: true,
      data: status,
    };
  } catch (error) {
    console.error("getPaymentStatusAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể kiểm tra trạng thái thanh toán.",
    };
  }
}

export async function switchToCodAction(orderCode: string) {
  try {
    const updated = await paymentService.switchToCod(orderCode);
    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    console.error("switchToCodAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể đổi sang phương thức COD.",
    };
  }
}
