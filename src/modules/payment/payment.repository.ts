import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { PaymentStatus, PaymentMethod, PaymentTransaction } from "@prisma/client";

export class PaymentRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Tạo bản ghi giao dịch thanh toán
   */
  async createPaymentTransaction(
    data: {
      orderId: string;
      provider?: string;
      providerRefId: string;
      amount: number;
      status: string;
      rawPayload?: string | null;
    },
    tx?: PrismaTransactionClient
  ): Promise<PaymentTransaction> {
    const db = this.getDb(tx);
    return db.paymentTransaction.create({
      data: {
        orderId: data.orderId,
        provider: data.provider || "SEPAY",
        providerRefId: data.providerRefId,
        amount: data.amount,
        status: data.status,
        rawPayload: data.rawPayload || null,
      },
    });
  }

  /**
   * Tìm giao dịch theo mã tham chiếu của cổng thanh toán (providerRefId)
   */
  async findByProviderRefId(
    providerRefId: string,
    tx?: PrismaTransactionClient
  ): Promise<PaymentTransaction | null> {
    const db = this.getDb(tx);
    return db.paymentTransaction.findUnique({
      where: { providerRefId },
    });
  }

  /**
   * Lấy danh sách giao dịch của 1 đơn hàng
   */
  async findByOrderId(
    orderId: string,
    tx?: PrismaTransactionClient
  ): Promise<PaymentTransaction[]> {
    const db = this.getDb(tx);
    return db.paymentTransaction.findMany({
      where: { orderId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Cập nhật trạng thái thanh toán của đơn hàng
   */
  async updateOrderPaymentStatus(
    orderId: string,
    paymentStatus: PaymentStatus,
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    return db.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });
  }

  /**
   * Chuyển đổi phương thức thanh toán sang COD
   */
  async updateOrderPaymentMethod(
    orderId: string,
    paymentMethod: PaymentMethod,
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    return db.order.update({
      where: { id: orderId },
      data: { paymentMethod },
    });
  }
}

export const paymentRepository = new PaymentRepository();
