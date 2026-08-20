import { describe, it, expect, beforeEach, vi } from "vitest";
import { OrderService } from "@/modules/order/order.service";
import type { CurrentActor } from "@/lib/actor";
import type { OrderStatus } from "@prisma/client";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    const mockTx = {};
    return fn(mockTx as any);
  }),
}));

describe("Order State Machine & FSM Business Rules (Task 26)", () => {
  let orderService: OrderService;
  let mockOrderRepo: any;
  let mockCartRepo: any;
  let mockCustomerSvc: any;
  let mockPromoRepo: any;
  let mockSettingsRepo: any;
  let mockInventoryRepo: any;

  const adminActor: CurrentActor = {
    isAuthenticated: true,
    userId: "admin-1",
    name: "Chủ Cửa Hàng",
    email: "owner@sonloc.vn",
    role: "OWNER",
    status: "ACTIVE",
    isLocked: false,
  };

  const staffActor: CurrentActor = {
    isAuthenticated: true,
    userId: "staff-1",
    name: "Nhân Viên",
    email: "staff@sonloc.vn",
    role: "STAFF",
    status: "ACTIVE",
    isLocked: false,
  };

  const sampleOrder = {
    id: "order-1",
    code: "SL260820-001",
    customerId: "cust-1",
    recipientName: "Nguyễn Văn An",
    phone: "0912345678",
    phoneNormalized: "0912345678",
    address: "123 Đường Số 1, HCM",
    subtotal: 500000,
    shippingFee: 30000,
    discountAmount: 0,
    total: 530000,
    paymentMethod: "COD",
    paymentStatus: "UNPAID",
    status: "PENDING" as OrderStatus,
    items: [
      {
        id: "item-1",
        orderId: "order-1",
        variantId: "variant-1",
        productName: "Nồi chiên không dầu",
        variantLabel: "6L Đen",
        unitPrice: 500000,
        quantity: 2,
        lineTotal: 1000000,
      },
    ],
    statusHistories: [],
  };

  beforeEach(() => {
    mockOrderRepo = {
      findById: vi.fn().mockImplementation((id: string) => {
        return JSON.parse(JSON.stringify(sampleOrder));
      }),
      updateOrderStatus: vi.fn().mockResolvedValue(true),
      addStatusHistory: vi.fn().mockResolvedValue(true),
    };

    mockCartRepo = {};
    mockCustomerSvc = {};
    mockPromoRepo = {};
    mockSettingsRepo = {};

    mockInventoryRepo = {
      findVariantById: vi.fn().mockResolvedValue({
        id: "variant-1",
        productId: "prod-1",
        stockQty: 10,
        price: 500000,
        product: {
          id: "prod-1",
          name: "Nồi chiên không dầu",
        },
      }),
      updateVariantStock: vi.fn().mockResolvedValue(true),
      updateProductTotalStockAndMinPrice: vi.fn().mockResolvedValue(true),
      createInventoryLog: vi.fn().mockResolvedValue(true),
    };

    orderService = new OrderService(
      mockOrderRepo,
      mockCartRepo,
      mockCustomerSvc,
      mockPromoRepo,
      mockSettingsRepo,
      mockInventoryRepo
    );
  });

  it("should confirm order and deduct stock in atomic transaction when stock is sufficient", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "PENDING",
    });

    await orderService.updateOrderStatus(adminActor, {
      orderId: "order-1",
      newStatus: "CONFIRMED",
      note: "Xác nhận qua điện thoại",
    });

    // Verify stock was checked and updated
    expect(mockInventoryRepo.findVariantById).toHaveBeenCalledWith("variant-1", expect.anything());
    expect(mockInventoryRepo.updateVariantStock).toHaveBeenCalledWith(
      expect.anything(),
      "variant-1",
      8 // 10 - 2 = 8
    );
    expect(mockInventoryRepo.updateProductTotalStockAndMinPrice).toHaveBeenCalledWith(
      expect.anything(),
      "prod-1"
    );

    // Verify InventoryLog was created with ORDER_CONFIRMED reason
    expect(mockInventoryRepo.createInventoryLog).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        variantId: "variant-1",
        beforeQty: 10,
        changeQty: -2,
        afterQty: 8,
        reason: "ORDER_CONFIRMED",
        orderId: "order-1",
      })
    );

    // Verify order status was updated
    expect(mockOrderRepo.updateOrderStatus).toHaveBeenCalledWith("order-1", "CONFIRMED", null, expect.anything());

    // Verify OrderStatusHistory was added
    expect(mockOrderRepo.addStatusHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: "order-1",
        fromStatus: "PENDING",
        toStatus: "CONFIRMED",
        actorUserId: "admin-1",
        actorType: "OWNER",
      }),
      expect.anything()
    );
  });

  it("should throw error and block confirmation if stock is insufficient, naming the exact product", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "PENDING",
    });

    mockInventoryRepo.findVariantById.mockResolvedValueOnce({
      id: "variant-1",
      productId: "prod-1",
      stockQty: 1, // Only 1 in stock, order requested 2
      product: { id: "prod-1", name: "Nồi chiên không dầu" },
    });

    await expect(
      orderService.updateOrderStatus(adminActor, {
        orderId: "order-1",
        newStatus: "CONFIRMED",
      })
    ).rejects.toThrow(/không đủ tồn kho để xác nhận đơn.*yêu cầu: 2.*tồn kho hiện tại: 1/);

    expect(mockInventoryRepo.updateVariantStock).not.toHaveBeenCalled();
    expect(mockOrderRepo.updateOrderStatus).not.toHaveBeenCalled();
  });

  it("should allow transition from CONFIRMED to SHIPPING", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "CONFIRMED",
    });

    await orderService.updateOrderStatus(staffActor, {
      orderId: "order-1",
      newStatus: "SHIPPING",
    });

    expect(mockOrderRepo.updateOrderStatus).toHaveBeenCalledWith("order-1", "SHIPPING", null, expect.anything());
    // Inventory not deducted again on shipping
    expect(mockInventoryRepo.updateVariantStock).not.toHaveBeenCalled();
  });

  it("should allow transition from SHIPPING to DELIVERED", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "SHIPPING",
    });

    await orderService.updateOrderStatus(staffActor, {
      orderId: "order-1",
      newStatus: "DELIVERED",
    });

    expect(mockOrderRepo.updateOrderStatus).toHaveBeenCalledWith("order-1", "DELIVERED", null, expect.anything());
  });

  it("should restore inventory when cancelling an already CONFIRMED or SHIPPING order", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "CONFIRMED",
    });

    mockInventoryRepo.findVariantById.mockResolvedValueOnce({
      id: "variant-1",
      productId: "prod-1",
      stockQty: 8,
      product: { id: "prod-1", name: "Nồi chiên không dầu" },
    });

    await orderService.updateOrderStatus(adminActor, {
      orderId: "order-1",
      newStatus: "CANCELLED",
      cancelReason: "Khách đổi ý không lấy nữa",
    });

    // Verify stock restored
    expect(mockInventoryRepo.updateVariantStock).toHaveBeenCalledWith(
      expect.anything(),
      "variant-1",
      10 // 8 + 2 = 10
    );
    expect(mockInventoryRepo.createInventoryLog).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        variantId: "variant-1",
        beforeQty: 8,
        changeQty: 2,
        afterQty: 10,
        reason: "ORDER_CANCELLED",
        orderId: "order-1",
      })
    );

    expect(mockOrderRepo.updateOrderStatus).toHaveBeenCalledWith(
      "order-1",
      "CANCELLED",
      "Khách đổi ý không lấy nữa",
      expect.anything()
    );
  });

  it("should require cancellation reason when cancelling an order", async () => {
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "PENDING",
    });

    await expect(
      orderService.updateOrderStatus(adminActor, {
        orderId: "order-1",
        newStatus: "CANCELLED",
        cancelReason: "",
      })
    ).rejects.toThrow(/Vui lòng nhập lý do hủy/);
  });

  it("should block invalid state transitions (skipping steps or moving backwards)", async () => {
    // Cannot skip from PENDING directly to SHIPPING
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "PENDING",
    });

    await expect(
      orderService.updateOrderStatus(adminActor, {
        orderId: "order-1",
        newStatus: "SHIPPING",
      })
    ).rejects.toThrow(/Chỉ đơn hàng ở trạng thái "Đã xác nhận" mới có thể chuyển sang "Đang giao"/);

    // Cannot move backwards from DELIVERED
    mockOrderRepo.findById.mockResolvedValueOnce({
      ...sampleOrder,
      status: "DELIVERED",
    });

    await expect(
      orderService.updateOrderStatus(adminActor, {
        orderId: "order-1",
        newStatus: "CONFIRMED",
      })
    ).rejects.toThrow(/Đơn hàng đã ở trạng thái kết thúc/);
  });
});
