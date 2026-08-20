import { describe, it, expect, beforeEach, vi } from "vitest";
import { OrderService } from "@/modules/order/order.service";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    const mockTx = {};
    return fn(mockTx as any);
  }),
}));

describe("Guest Order Tracking & Cancellation (Task 27)", () => {
  let orderService: OrderService;
  let mockOrderRepo: any;

  const sampleOrder = {
    id: "order-1",
    code: "SL260820-001",
    customerId: "cust-1",
    recipientName: "Nguyễn Văn An",
    phone: "0912345678",
    phoneNormalized: "0912345678",
    address: "123 Đường Số 1, HCM",
    total: 530000,
    status: "PENDING",
    items: [],
    statusHistories: [],
  };

  beforeEach(() => {
    mockOrderRepo = {
      findByCodeAndPhone: vi.fn().mockImplementation((code: string, phoneNormalized: string) => {
        if (code === "SL260820-001" && phoneNormalized === "0912345678") {
          return JSON.parse(JSON.stringify(sampleOrder));
        }
        return null;
      }),
      findById: vi.fn().mockResolvedValue(sampleOrder),
      updateOrderStatus: vi.fn().mockResolvedValue(true),
      addStatusHistory: vi.fn().mockResolvedValue(true),
    };

    orderService = new OrderService(
      mockOrderRepo,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any
    );
  });

  it("should successfully track order when both code and phone match", async () => {
    const result = await orderService.trackGuestOrder(
      {
        orderCode: "SL260820-001",
        phone: "+84912345678", // with prefix to verify normalization
      },
      "ip-1"
    );

    expect(result).toBeDefined();
    expect(result.code).toBe("SL260820-001");
    expect(mockOrderRepo.findByCodeAndPhone).toHaveBeenCalledWith("SL260820-001", "0912345678");
  });

  it("should return generic not found error when phone is wrong (preventing enumeration)", async () => {
    await expect(
      orderService.trackGuestOrder(
        {
          orderCode: "SL260820-001",
          phone: "0987654321", // Wrong phone
        },
        "ip-2"
      )
    ).rejects.toThrow("Không tìm thấy đơn hàng phù hợp với thông tin đã nhập.");
  });

  it("should allow guest to cancel order when status is PENDING", async () => {
    const result = await orderService.cancelGuestOrder(
      {
        orderCode: "SL260820-001",
        phone: "0912345678",
        reason: "Tôi muốn đổi địa chỉ nhận hàng",
      },
      "ip-3"
    );

    expect(result).toBeDefined();
    expect(mockOrderRepo.updateOrderStatus).toHaveBeenCalledWith(
      "order-1",
      "CANCELLED",
      "Tôi muốn đổi địa chỉ nhận hàng",
      expect.anything()
    );
    expect(mockOrderRepo.addStatusHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: "order-1",
        fromStatus: "PENDING",
        toStatus: "CANCELLED",
        actorType: "CUSTOMER",
      }),
      expect.anything()
    );
  });

  it("should reject guest self-cancellation if order has already been CONFIRMED or SHIPPING", async () => {
    mockOrderRepo.findByCodeAndPhone.mockResolvedValueOnce({
      ...sampleOrder,
      status: "CONFIRMED",
    });

    await expect(
      orderService.cancelGuestOrder(
        {
          orderCode: "SL260820-001",
          phone: "0912345678",
          reason: "Không muốn mua nữa",
        },
        "ip-4"
      )
    ).rejects.toThrow(/Đơn hàng đã được xác nhận hoặc đang giao.*liên hệ trực tiếp hotline/);

    expect(mockOrderRepo.updateOrderStatus).not.toHaveBeenCalled();
  });
});
