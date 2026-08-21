import { timingSafeEqual } from "crypto";
import { paymentRepository, PaymentRepository } from "./payment.repository";
import { orderRepository, OrderRepository } from "@/modules/order/order.repository";
import { runInTransaction, PrismaTransactionClient } from "@/lib/transaction";
import { BusinessRuleError, NotFoundError, UnauthorizedError } from "@/shared/errors";
import { sepayWebhookSchema } from "./schema";
import type { CreatePaymentQrResult } from "./types";

function safeTimingCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export class PaymentService {
  constructor(
    private readonly repo: PaymentRepository = paymentRepository,
    private readonly orderRepo: OrderRepository = orderRepository
  ) {}

  /**
   * Sinh thông tin mã VietQR để khách hàng quét mã chuyển khoản qua SePay
   */
  generateVietQr(order: { code: string; total: number }): CreatePaymentQrResult {
    const bankName = process.env.SEPAY_BANK_NAME || "MBBank";
    const accountNumber = process.env.SEPAY_ACCOUNT_NO || "0912345678";
    const accountName = process.env.SEPAY_ACCOUNT_NAME || "CAO HOANG SON";

    // URL chuẩn sinh mã VietQR từ SePay: https://qr.sepay.vn/img?acc=...&bank=...&amount=...&des=...
    const encodedBank = encodeURIComponent(bankName);
    const encodedAcc = encodeURIComponent(accountNumber);
    const encodedDes = encodeURIComponent(order.code);
    const qrCodeUrl = `https://qr.sepay.vn/img?acc=${encodedAcc}&bank=${encodedBank}&amount=${order.total}&des=${encodedDes}&template=compact`;

    return {
      qrCodeUrl,
      bankName,
      accountNumber,
      accountName,
      amount: order.total,
      orderCode: order.code,
    };
  }

  /**
   * Xử lý webhook từ SePay khi có biến động số dư ngân hàng (Idempotent & Atomic).
   * - Xác thực chữ ký/API key nếu có.
   * - Trích xuất mã đơn hàng từ nội dung giao dịch.
   * - Chống trùng lặp bằng unique providerRefId.
   * - Cập nhật paymentStatus = PAID và ghi nhận lịch sử nếu đủ tiền.
   * - Đánh dấu MISMATCH nếu thiếu tiền.
   */
  async processSepayWebhook(
    payload: unknown,
    authHeader?: string | null
  ): Promise<{ success: boolean; message: string }> {
    // 1. Kiểm tra API Key (Fail-closed)
    const expectedApiKey = process.env.SEPAY_API_KEY?.trim();
    if (!expectedApiKey) {
      throw new UnauthorizedError("Hệ thống thanh toán SePay chưa được cấu hình khóa bảo mật.");
    }

    const cleanAuth = (authHeader || "").trim();
    const isHeaderValid =
      safeTimingCompare(cleanAuth, `Apikey ${expectedApiKey}`) ||
      safeTimingCompare(cleanAuth, expectedApiKey) ||
      safeTimingCompare(cleanAuth, `Bearer ${expectedApiKey}`);

    if (!isHeaderValid) {
      throw new UnauthorizedError("Khóa xác thực SePay API Key không hợp lệ.");
    }

    // 2. Validate payload schema
    const parsed = sepayWebhookSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.errors[0]?.message || "Payload SePay không đúng định dạng.",
      };
    }

    const data = parsed.data;
    const providerRefId = String(data.referenceCode || data.id);
    const content = data.content || data.description || data.code || "";

    // 3. Trích xuất mã đơn hàng dạng SLyymmdd-xxx
    const codeMatch = /SL\d{6}-\d{3,}/i.exec(content);
    if (!codeMatch) {
      return {
        success: true,
        message: `Nội dung chuyển khoản "${content}" không chứa mã đơn hàng Minimart Sonloc hợp lệ.`,
      };
    }

    const orderCode = codeMatch[0].toUpperCase();

    // 4. Tìm đơn hàng tương ứng
    const order = await this.orderRepo.findByCode(orderCode);
    if (!order) {
      return {
        success: true,
        message: `Không tìm thấy đơn hàng với mã "${orderCode}".`,
      };
    }

    const transferAmount = data.transferAmount ?? data.amount ?? 0;

    // 5. Thực thi đối soát trong Atomic Transaction
    return runInTransaction(async (tx: PrismaTransactionClient) => {
      // Chống duplicate: kiểm tra xem transaction này đã được xử lý chưa
      const existingTx = await this.repo.findByProviderRefId(providerRefId, tx);
      if (existingTx) {
        return {
          success: true,
          message: `Giao dịch ${providerRefId} đã được xử lý trước đó (Idempotent).`,
        };
      }

      const isAmountValid = transferAmount >= order.total;

      if (isAmountValid) {
        // Cập nhật đơn hàng thành Đã thanh toán
        await this.repo.updateOrderPaymentStatus(order.id, "PAID", tx);

        // Lưu PaymentTransaction thành công
        await this.repo.createPaymentTransaction(
          {
            orderId: order.id,
            provider: "SEPAY",
            providerRefId,
            amount: transferAmount,
            status: "SUCCESS",
            rawPayload: JSON.stringify(payload),
          },
          tx
        );

        // Ghi lịch sử đơn hàng
        await this.orderRepo.addStatusHistory(
          {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: order.status,
            actorType: "SYSTEM",
            note: `Thanh toán VietQR SePay thành công qua giao dịch ${providerRefId} (${transferAmount.toLocaleString("vi-VN")}đ)`,
          },
          tx
        );

        return {
          success: true,
          message: `Đã xác nhận thanh toán thành công cho đơn hàng ${orderCode}.`,
        };
      } else {
        // Ghi nhận giao dịch không khớp số tiền
        await this.repo.createPaymentTransaction(
          {
            orderId: order.id,
            provider: "SEPAY",
            providerRefId,
            amount: transferAmount,
            status: "MISMATCH",
            rawPayload: JSON.stringify(payload),
          },
          tx
        );

        // Ghi cảnh báo vào lịch sử đơn hàng
        await this.orderRepo.addStatusHistory(
          {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: order.status,
            actorType: "SYSTEM",
            note: `Giao dịch SePay không khớp số tiền (Đã chuyển: ${transferAmount.toLocaleString("vi-VN")}đ, Cần: ${order.total.toLocaleString("vi-VN")}đ) - GD: ${providerRefId}`,
          },
          tx
        );

        return {
          success: true,
          message: `Giao dịch ${providerRefId} không khớp số tiền cho đơn ${orderCode}.`,
        };
      }
    });
  }

  /**
   * Lấy trạng thái thanh toán của một đơn hàng
   */
  async getPaymentStatus(orderCode: string): Promise<{
    code: string;
    status: string;
    paymentStatus: string;
    isPaid: boolean;
  }> {
    const order = await this.orderRepo.findByCode(orderCode);
    if (!order) {
      throw new NotFoundError(`Không tìm thấy đơn hàng ${orderCode}.`);
    }

    return {
      code: order.code,
      status: order.status,
      paymentStatus: order.paymentStatus,
      isPaid: order.paymentStatus === "PAID",
    };
  }

  /**
   * Chuyển đổi phương thức thanh toán của đơn sang COD
   */
  async switchToCod(orderCode: string) {
    const order = await this.orderRepo.findByCode(orderCode);
    if (!order) {
      throw new NotFoundError(`Không tìm thấy đơn hàng ${orderCode}.`);
    }

    if (order.paymentStatus === "PAID") {
      throw new BusinessRuleError("Đơn hàng đã thanh toán thành công, không thể đổi sang COD.", "ALREADY_PAID");
    }

    if (order.status === "DELIVERED" || order.status === "CANCELLED") {
      throw new BusinessRuleError("Đơn hàng đã kết thúc, không thể thay đổi phương thức thanh toán.", "INVALID_ORDER_STATUS");
    }

    return runInTransaction(async (tx: PrismaTransactionClient) => {
      await this.repo.updateOrderPaymentMethod(order.id, "COD", tx);
      await this.orderRepo.addStatusHistory(
        {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: order.status,
          actorType: "CUSTOMER",
          note: "Khách hàng đổi phương thức thanh toán từ VietQR sang COD",
        },
        tx
      );

      return this.orderRepo.findByCode(orderCode, tx);
    });
  }
}

export const paymentService = new PaymentService();
