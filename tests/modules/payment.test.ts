import { describe, it, expect, vi, beforeEach } from "vitest";
import { PaymentService } from "@/modules/payment/payment.service";
import { PaymentRepository } from "@/modules/payment/payment.repository";
import { OrderRepository } from "@/modules/order/order.repository";
import { BusinessRuleError, UnauthorizedError } from "@/shared/errors";
import type { OrderWithDetails } from "@/modules/order/types";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    return fn({} as any);
  }),
}));

describe("PaymentService & SePay Webhook (Task 24)", () => {
  let paymentRepo: PaymentRepository;
  let orderRepo: OrderRepository;
  let service: PaymentService;

  const mockOrder: OrderWithDetails = {
    id: "ord-100",
    code: "SL260820-001",
    customerId: "cust-1",
    recipientName: "Nguyễn Văn A",
    phone: "0912345678",
    phoneNormalized: "0912345678",
    address: "123 Đường ABC",
    note: null,
    subtotal: 1000000,
    shippingFee: 0,
    discountAmount: 0,
    total: 1000000,
    paymentMethod: "SEPAY",
    paymentStatus: "UNPAID",
    status: "PENDING",
    couponCode: null,
    cancelReason: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [],
    statusHistories: [],
  };

  beforeEach(() => {
    process.env.SEPAY_API_KEY = "test-sepay-key";
    paymentRepo = new PaymentRepository();
    orderRepo = new OrderRepository();
    service = new PaymentService(paymentRepo, orderRepo);

    vi.spyOn(orderRepo, "findByCode").mockResolvedValue(mockOrder);
    vi.spyOn(paymentRepo, "updateOrderPaymentStatus").mockResolvedValue({} as any);
    vi.spyOn(paymentRepo, "createPaymentTransaction").mockResolvedValue({} as any);
    vi.spyOn(orderRepo, "addStatusHistory").mockResolvedValue({} as any);
  });

  describe("generateVietQr", () => {
    it("should generate a valid VietQR image URL with correct parameters", () => {
      const result = service.generateVietQr({
        code: "SL260820-001",
        total: 1230000,
      });

      expect(result.qrCodeUrl).toContain("https://qr.sepay.vn/img");
      expect(result.qrCodeUrl).toContain("amount=1230000");
      expect(result.qrCodeUrl).toContain("des=SL260820-001");
      expect(result.amount).toBe(1230000);
      expect(result.orderCode).toBe("SL260820-001");
    });
  });

  describe("processSepayWebhook", () => {
    it("should successfully process payment webhook and update order to PAID", async () => {
      vi.spyOn(paymentRepo, "findByProviderRefId").mockResolvedValue(null);
      const updateStatusSpy = vi.spyOn(paymentRepo, "updateOrderPaymentStatus");
      const createTxSpy = vi.spyOn(paymentRepo, "createPaymentTransaction");

      const payload = {
        id: "tx-123456",
        gateway: "MBBank",
        transactionDate: "2026-08-20 12:00:00",
        accountNumber: "0912345678",
        content: "Thanh toan don hang SL260820-001",
        transferType: "in",
        transferAmount: 1000000,
        referenceCode: "REF-9999",
      };

      const result = await service.processSepayWebhook(payload, "Apikey test-sepay-key");

      expect(result.success).toBe(true);
      expect(updateStatusSpy).toHaveBeenCalledWith("ord-100", "PAID", expect.anything());
      expect(createTxSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: "ord-100",
          providerRefId: "REF-9999",
          amount: 1000000,
          status: "SUCCESS",
        }),
        expect.anything()
      );
    });

    it("should be idempotent and ignore duplicate webhook with same reference code", async () => {
      // Mock that transaction already exists
      vi.spyOn(paymentRepo, "findByProviderRefId").mockResolvedValue({
        id: "existing-tx",
        orderId: "ord-100",
        provider: "SEPAY",
        providerRefId: "REF-DUPLICATE",
        amount: 1000000,
        status: "SUCCESS",
        rawPayload: null,
        createdAt: new Date(),
      });

      const updateStatusSpy = vi.spyOn(paymentRepo, "updateOrderPaymentStatus");

      const payload = {
        id: "tx-duplicate",
        content: "Thanh toan SL260820-001",
        transferAmount: 1000000,
        referenceCode: "REF-DUPLICATE",
      };

      const result = await service.processSepayWebhook(payload, "Apikey test-sepay-key");

      expect(result.success).toBe(true);
      expect(result.message).toContain("Idempotent");
      expect(updateStatusSpy).not.toHaveBeenCalled();
    });

    it("should record MISMATCH transaction if transferAmount is less than order total", async () => {
      vi.spyOn(paymentRepo, "findByProviderRefId").mockResolvedValue(null);
      const updateStatusSpy = vi.spyOn(paymentRepo, "updateOrderPaymentStatus");
      const createTxSpy = vi.spyOn(paymentRepo, "createPaymentTransaction");

      const payload = {
        id: "tx-underpaid",
        content: "Thanh toan SL260820-001",
        transferAmount: 500000, // Order total is 1.000.000đ
        referenceCode: "REF-UNDERPAID",
      };

      const result = await service.processSepayWebhook(payload, "Apikey test-sepay-key");

      expect(result.success).toBe(true);
      expect(updateStatusSpy).not.toHaveBeenCalled(); // Should NOT set to PAID
      expect(createTxSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: "ord-100",
          providerRefId: "REF-UNDERPAID",
          amount: 500000,
          status: "MISMATCH",
        }),
        expect.anything()
      );
    });

    it("should fail closed if SEPAY_API_KEY is not configured", async () => {
      delete process.env.SEPAY_API_KEY;

      const payload = {
        id: "tx-unauth",
        content: "SL260820-001",
        transferAmount: 1000000,
      };

      await expect(
        service.processSepayWebhook(payload, "Apikey any-key")
      ).rejects.toThrow(UnauthorizedError);
    });

    it("should reject unauthorized request when SEPAY_API_KEY is configured and header is wrong", async () => {
      process.env.SEPAY_API_KEY = "secret-key-123";

      const payload = {
        id: "tx-unauth",
        content: "SL260820-001",
        transferAmount: 1000000,
      };

      await expect(
        service.processSepayWebhook(payload, "Apikey wrong-key")
      ).rejects.toThrow(UnauthorizedError);

      delete process.env.SEPAY_API_KEY;
    });
  });

  describe("switchToCod", () => {
    it("should allow switching unpaid SePay order to COD", async () => {
      const updateMethodSpy = vi
        .spyOn(paymentRepo, "updateOrderPaymentMethod")
        .mockResolvedValue({} as any);
      const addHistorySpy = vi.spyOn(orderRepo, "addStatusHistory").mockResolvedValue({} as any);

      await service.switchToCod("SL260820-001");

      expect(updateMethodSpy).toHaveBeenCalledWith("ord-100", "COD", expect.anything());
      expect(addHistorySpy).toHaveBeenCalledWith(
        expect.objectContaining({
          actorType: "CUSTOMER",
          note: expect.stringContaining("COD"),
        }),
        expect.anything()
      );
    });

    it("should reject switching to COD if order is already PAID", async () => {
      const paidOrder = {
        ...mockOrder,
        paymentStatus: "PAID" as const,
      };
      vi.spyOn(orderRepo, "findByCode").mockResolvedValue(paidOrder);

      await expect(service.switchToCod("SL260820-001")).rejects.toThrow(BusinessRuleError);
    });
  });
});
