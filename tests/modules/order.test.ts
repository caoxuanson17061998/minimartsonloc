import { describe, it, expect, vi, beforeEach } from "vitest";
import { OrderService } from "@/modules/order/order.service";
import { OrderRepository } from "@/modules/order/order.repository";
import { CartRepository } from "@/modules/cart/cart.repository";
import { CustomerService } from "@/modules/customer/customer.service";
import { PromotionRepository } from "@/modules/promotion/promotion.repository";
import { SettingsRepository } from "@/modules/settings/repository";
import { BusinessRuleError, ValidationError } from "@/shared/errors";
import type { CreateOrderInput } from "@/modules/order/schema";
import type { StoreSettings } from "@prisma/client";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    const mockTx = {
      promotion: {
        update: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };
    return fn(mockTx as any);
  }),
}));

describe("OrderService (Task 23)", () => {
  let orderRepo: OrderRepository;
  let cartRepo: CartRepository;
  let customerSvc: CustomerService;
  let promoRepo: PromotionRepository;
  let settingsRepo: SettingsRepository;
  let service: OrderService;

  const now = new Date("2026-08-20T10:00:00Z");

  const mockSettings: StoreSettings = {
    id: 1,
    storeName: "Minimart Sonloc",
    logoUrl: null,
    phone: "0912345678",
    address: "123 Son Loc",
    openingHours: "8:00 - 21:30",
    shippingFee: 30000,
    freeShippingThreshold: 500000,
    lowStockThreshold: 5,
    codEnabled: true,
    sepayEnabled: true,
    shippingPolicy: null,
    returnPolicy: null,
    updatedAt: new Date(),
  };

  const mockProduct = {
    id: "prod-chao",
    name: "Chảo chống dính sâu lòng",
    nameNormalized: "chao chong dinh sau long",
    slug: "chao-chong-dinh",
    categoryId: "cat-noi-chao",
    isVisible: true,
    category: {
      id: "cat-noi-chao",
      name: "Nồi chảo",
      slug: "noi-chao",
      isVisible: true,
    },
    images: [{ id: "img-1", url: "https://example.com/chao.jpg", sortOrder: 0 }],
  };

  const mockVariant = {
    id: "var-26cm",
    productId: "prod-chao",
    optionValue: "26cm",
    price: 350000,
    salePrice: null,
    stockQty: 10,
    isDefault: false,
    product: mockProduct,
  };

  const mockCustomer = {
    id: "cust-1",
    name: "Nguyễn Văn A",
    phoneNormalized: "0912345678",
    lastAddress: "123 Đường ABC",
    userId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    orderRepo = new OrderRepository();
    cartRepo = new CartRepository();
    customerSvc = new CustomerService();
    promoRepo = new PromotionRepository();
    settingsRepo = new SettingsRepository();
    service = new OrderService(orderRepo, cartRepo, customerSvc, promoRepo, settingsRepo);

    vi.spyOn(settingsRepo, "getStoreSettings").mockResolvedValue(mockSettings);
    vi.spyOn(promoRepo, "findActivePromotionsForPricing").mockResolvedValue([]);
    vi.spyOn(customerSvc, "findOrCreateCustomer").mockResolvedValue(mockCustomer);
    vi.spyOn(orderRepo, "countOrdersInDay").mockResolvedValue(0);
    vi.spyOn(orderRepo, "generateNextOrderCode").mockResolvedValue("SL260820-001");
  });

  it("should create a valid COD order with correct immutable snapshots and pricing", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant as any]);

    const createdOrderMock = {
      id: "ord-1",
      code: "SL260820-001",
      customerId: "cust-1",
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      phoneNormalized: "0912345678",
      address: "123 Đường ABC",
      note: null,
      subtotal: 700000, // 350.000 * 2
      shippingFee: 0, // >= 500.000đ freeship
      discountAmount: 0,
      total: 700000,
      paymentMethod: "COD" as const,
      paymentStatus: "UNPAID" as const,
      status: "PENDING" as const,
      couponCode: null,
      cancelReason: null,
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: "item-1",
          orderId: "ord-1",
          variantId: "var-26cm",
          productName: "Chảo chống dính sâu lòng",
          variantLabel: "26cm",
          imageUrl: "https://example.com/chao.jpg",
          unitPrice: 350000,
          quantity: 2,
          lineTotal: 700000,
        },
      ],
      statusHistories: [],
    };

    const createSpy = vi
      .spyOn(orderRepo, "createOrderWithDetails")
      .mockResolvedValue(createdOrderMock as any);

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC, Quận 1",
      note: "Gọi trước khi giao",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 2 }],
    };

    const result = await service.createOrder(input, now);

    expect(result.code).toBe("SL260820-001");
    expect(result.subtotal).toBe(700000);
    expect(result.shippingFee).toBe(0); // Freeship
    expect(result.total).toBe(700000);
    expect(createSpy).toHaveBeenCalled();
  });

  it("should charge shipping fee if subtotal is below freeShippingThreshold", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant as any]);

    const createdOrderMock = {
      id: "ord-2",
      code: "SL260820-001",
      customerId: "cust-1",
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      phoneNormalized: "0912345678",
      address: "123 Đường ABC",
      note: null,
      subtotal: 350000,
      shippingFee: 30000, // < 500.000đ threshold
      discountAmount: 0,
      total: 380000,
      paymentMethod: "COD" as const,
      paymentStatus: "UNPAID" as const,
      status: "PENDING" as const,
      couponCode: null,
      cancelReason: null,
      createdAt: now,
      updatedAt: now,
      items: [],
      statusHistories: [],
    };

    vi.spyOn(orderRepo, "createOrderWithDetails").mockResolvedValue(createdOrderMock as any);

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC, Quận 1",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 1 }],
    };

    const result = await service.createOrder(input, now);
    expect(result.shippingFee).toBe(30000);
    expect(result.total).toBe(380000);
  });

  it("should reject order creation if variant is out of stock or insufficient stock", async () => {
    const lowStockVariant = {
      ...mockVariant,
      stockQty: 1,
    };
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([lowStockVariant as any]);

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 3 }],
    };

    await expect(service.createOrder(input, now)).rejects.toThrow(BusinessRuleError);
  });

  it("should validate and apply coupon code during order creation", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant as any]);

    const mockCoupon = {
      id: "promo-cp-50k",
      name: "Giảm 50k",
      discountType: "FIXED" as const,
      discountValue: 50000,
      scope: "ORDER" as const,
      couponCode: "GIAM50K",
      minOrderValue: 200000,
      maxUses: 100,
      usedCount: 5,
      startAt: new Date("2026-08-01"),
      endAt: new Date("2026-08-30"),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      targets: [],
    };

    vi.spyOn(promoRepo, "findByCouponCode").mockResolvedValue(mockCoupon as any);

    const createdOrderMock = {
      id: "ord-3",
      code: "SL260820-001",
      customerId: "cust-1",
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      phoneNormalized: "0912345678",
      address: "123 Đường ABC",
      subtotal: 700000,
      shippingFee: 0,
      discountAmount: 50000,
      total: 650000,
      paymentMethod: "COD" as const,
      paymentStatus: "UNPAID" as const,
      status: "PENDING" as const,
      couponCode: "GIAM50K",
      cancelReason: null,
      createdAt: now,
      updatedAt: now,
      items: [],
      statusHistories: [],
    };

    vi.spyOn(orderRepo, "createOrderWithDetails").mockResolvedValue(createdOrderMock as any);

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 2 }],
      couponCode: "GIAM50K",
    };

    const result = await service.createOrder(input, now);
    expect(result.discountAmount).toBe(50000);
    expect(result.total).toBe(650000);
  });

  it("should return existing order on duplicate submit with same idempotency key", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant as any]);

    const createdOrderMock = {
      id: "ord-4",
      code: "SL260820-004",
      customerId: "cust-1",
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      phoneNormalized: "0912345678",
      address: "123 Đường ABC",
      subtotal: 350000,
      shippingFee: 30000,
      discountAmount: 0,
      total: 380000,
      paymentMethod: "COD" as const,
      paymentStatus: "UNPAID" as const,
      status: "PENDING" as const,
      couponCode: null,
      cancelReason: null,
      createdAt: now,
      updatedAt: now,
      items: [],
      statusHistories: [],
    };

    vi.spyOn(orderRepo, "createOrderWithDetails").mockResolvedValue(createdOrderMock as any);
    vi.spyOn(orderRepo, "findByCode").mockResolvedValue(createdOrderMock as any);

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 1 }],
      idempotencyKey: "test-idem-key-123",
    };

    // First call
    const order1 = await service.createOrder(input, now);
    expect(order1.code).toBe("SL260820-004");

    // Second call with same key -> should retrieve existing order without re-creating
    const order2 = await service.createOrder(input, now);
    expect(order2.code).toBe("SL260820-004");
  });

  it("should reject order creation if coupon usage quota was consumed concurrently (atomic check)", async () => {
    vi.spyOn(cartRepo, "findVariantsForCart").mockResolvedValue([mockVariant as any]);

    const mockCoupon = {
      id: "promo-cp-limit",
      name: "Giảm 50k",
      discountType: "FIXED" as const,
      discountValue: 50000,
      scope: "ORDER" as const,
      couponCode: "HOT50K",
      minOrderValue: 200000,
      maxUses: 10,
      usedCount: 9,
      startAt: new Date("2026-08-01"),
      endAt: new Date("2026-08-30"),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      targets: [],
    };

    vi.spyOn(promoRepo, "findByCouponCode").mockResolvedValue(mockCoupon as any);

    // Mock transaction returning count: 0 for updateMany (concurrent taker)
    const { runInTransaction } = await import("@/lib/transaction");
    (runInTransaction as any).mockImplementationOnce(async (fn: any) => {
      const mockTx = {
        promotion: {
          updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        },
      };
      return fn(mockTx);
    });

    const input: CreateOrderInput = {
      recipientName: "Nguyễn Văn A",
      phone: "0912345678",
      address: "123 Đường ABC",
      paymentMethod: "COD",
      items: [{ variantId: "var-26cm", quantity: 2 }],
      couponCode: "HOT50K",
    };

    await expect(service.createOrder(input, now)).rejects.toThrow(
      "Mã giảm giá đã hết lượt sử dụng hoặc không còn hiệu lực."
    );
  });
});

