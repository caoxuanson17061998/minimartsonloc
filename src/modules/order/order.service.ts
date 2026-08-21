import { orderRepository, OrderRepository } from "./order.repository";
import { cartRepository, CartRepository } from "@/modules/cart/cart.repository";
import { customerService, CustomerService } from "@/modules/customer/customer.service";
import { promotionRepository, PromotionRepository } from "@/modules/promotion/promotion.repository";
import { settingsRepository, SettingsRepository } from "@/modules/settings/repository";
import { inventoryRepository, InventoryRepository } from "@/modules/inventory/inventory.repository";
import { calculateOrderPricing, validateCoupon } from "@/modules/promotion/pricing.engine";
import { normalizePhone } from "@/shared/phone";
import { runInTransaction, PrismaTransactionClient } from "@/lib/transaction";
import { hasPermission, CAPABILITIES } from "@/shared/permissions";
import { BusinessRuleError, ValidationError, ForbiddenError, NotFoundError } from "@/shared/errors";
import { checkRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import type { CurrentActor } from "@/lib/actor";
import {
  createOrderSchema,
  orderFilterSchema,
  updateOrderStatusSchema,
  trackOrderSchema,
  guestCancelOrderSchema,
  type CreateOrderInput,
  type OrderFilterInput,
  type UpdateOrderStatusInput,
  type TrackOrderInput,
  type GuestCancelOrderInput,
} from "./schema";
import type {
  OrderWithDetails,
  AdminOrderListItemDTO,
  OrderStatusCountsDTO,
  OrderStatus,
  ActorType,
  PaymentMethod,
} from "./types";

// Cache tạm thời lưu các Idempotency Key trong 5 phút để chống double-submit
const idempotencyKeyMap = new Map<string, { orderCode: string; expiresAt: number }>();

function cleanupExpiredKeys() {
  const now = Date.now();
  for (const [key, val] of idempotencyKeyMap.entries()) {
    if (val.expiresAt < now) {
      idempotencyKeyMap.delete(key);
    }
  }
}

export class OrderService {
  constructor(
    private readonly repo: OrderRepository = orderRepository,
    private readonly cartRepo: CartRepository = cartRepository,
    private readonly customerSvc: CustomerService = customerService,
    private readonly promoRepo: PromotionRepository = promotionRepository,
    private readonly settingsRepo: SettingsRepository = settingsRepository,
    private readonly inventoryRepo: InventoryRepository = inventoryRepository
  ) {}

  /**
   * Tạo đơn hàng mới trong một Atomic Transaction (Task 23).
   */
  async createOrder(input: CreateOrderInput, now: Date = new Date()): Promise<OrderWithDetails> {
    const validated = createOrderSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Thông tin đặt hàng không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const data = validated.data;

    // Kiểm tra Idempotency Key
    if (data.idempotencyKey) {
      cleanupExpiredKeys();
      const existing = idempotencyKeyMap.get(data.idempotencyKey);
      if (existing) {
        const order = await this.repo.findByCode(existing.orderCode);
        if (order) return order;
      }
    }

    return runInTransaction(async (tx: PrismaTransactionClient) => {
      // 1. Kiểm tra cấu hình thanh toán từ StoreSettings
      const settings = await this.settingsRepo.getStoreSettings(tx);
      if (data.paymentMethod === "COD" && !settings.codEnabled) {
        throw new BusinessRuleError("Phương thức thanh toán COD hiện đang tạm ngưng.", "PAYMENT_METHOD_DISABLED");
      }
      if (data.paymentMethod === "SEPAY" && !settings.sepayEnabled) {
        throw new BusinessRuleError("Phương thức thanh toán chuyển khoản SePay hiện đang tạm ngưng.", "PAYMENT_METHOD_DISABLED");
      }

      // 2. Đọc lại toàn bộ biến thể từ database (P3 - Server là nguồn sự thật)
      const variantIds = data.items.map((i) => i.variantId);
      const variants = await this.cartRepo.findVariantsForCart(variantIds, tx);
      const variantMap = new Map(variants.map((v) => [v.id, v]));

      // 3. Kiểm tra tính hợp lệ và tồn kho từng sản phẩm
      for (const item of data.items) {
        const variant = variantMap.get(item.variantId);
        if (!variant) {
          throw new BusinessRuleError(
            `Sản phẩm trong giỏ hàng không tồn tại hoặc đã bị xóa.`,
            "PRODUCT_NOT_FOUND"
          );
        }

        const product = variant.product;
        const isVisible = product.isVisible && (!product.category || product.category.isVisible);
        if (!isVisible) {
          throw new BusinessRuleError(
            `Sản phẩm "${product.name}" hiện đang tạm ngừng kinh doanh.`,
            "PRODUCT_HIDDEN"
          );
        }

        if (variant.stockQty <= 0) {
          throw new BusinessRuleError(
            `Sản phẩm "${product.name}" (${variant.optionValue || "Mặc định"}) đã hết hàng.`,
            "OUT_OF_STOCK"
          );
        }

        if (variant.stockQty < item.quantity) {
          throw new BusinessRuleError(
            `Sản phẩm "${product.name}" (${variant.optionValue || "Mặc định"}) không đủ tồn kho (yêu cầu: ${item.quantity}, còn lại: ${variant.stockQty}).`,
            "INSUFFICIENT_STOCK"
          );
        }
      }

      // 4. Lấy các chương trình khuyến mãi tự động đang hoạt động
      const activePromotions = await this.promoRepo.findActivePromotionsForPricing(now, tx);

      // 5. Kiểm tra Coupon voucher nếu có
      let couponPromotion = null;
      if (data.couponCode) {
        const foundCoupon = await this.promoRepo.findByCouponCode(data.couponCode, tx);
        if (!foundCoupon) {
          throw new BusinessRuleError("Mã giảm giá không tồn tại.", "COUPON_NOT_FOUND");
        }

        const tempPricing = calculateOrderPricing({
          items: data.items.map((item) => {
            const v = variantMap.get(item.variantId)!;
            return {
              variantId: v.id,
              productId: v.productId,
              categoryId: v.product.categoryId,
              price: v.price,
              salePrice: v.salePrice,
              quantity: item.quantity,
            };
          }),
          activePromotions,
          shippingFee: settings.shippingFee,
          freeShippingThreshold: settings.freeShippingThreshold,
          now,
        });

        const couponValidation = validateCoupon({
          couponCode: data.couponCode,
          subtotal: tempPricing.subtotal,
          couponPromotion: foundCoupon,
          now,
        });

        if (!couponValidation.isValid) {
          throw new BusinessRuleError(
            couponValidation.message || "Mã giảm giá không hợp lệ.",
            "COUPON_INVALID"
          );
        }

        couponPromotion = foundCoupon;

        const updatedCount = await tx.promotion.updateMany({
          where: {
            id: foundCoupon.id,
            isActive: true,
            ...(foundCoupon.maxUses !== null ? { usedCount: { lt: foundCoupon.maxUses } } : {}),
          },
          data: { usedCount: { increment: 1 } },
        });

        if (updatedCount.count === 0) {
          throw new BusinessRuleError(
            "Mã giảm giá đã hết lượt sử dụng hoặc không còn hiệu lực.",
            "COUPON_EXPIRED_OR_LIMIT_REACHED"
          );
        }
      }

      // 6. Tính toán toàn bộ chi phí đơn hàng với pricing engine
      const pricingResult = calculateOrderPricing({
        items: data.items.map((item) => {
          const v = variantMap.get(item.variantId)!;
          return {
            variantId: v.id,
            productId: v.productId,
            categoryId: v.product.categoryId,
            price: v.price,
            salePrice: v.salePrice,
            quantity: item.quantity,
          };
        }),
        activePromotions,
        couponPromotion,
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
        now,
      });

      // 7. Tìm hoặc tạo Customer theo phoneNormalized
      const customer = await this.customerSvc.findOrCreateCustomer(
        data.recipientName,
        data.phone,
        data.address,
        tx
      );

      // 8. Sinh mã đơn hàng theo định dạng chuẩn SLyymmdd-xxx (Concurrency-safe)
      const orderCode = await this.repo.generateNextOrderCode(now, tx);

      // 9. Tạo OrderItem snapshots bất biến (P4)
      const itemsSnapshot = data.items.map((item) => {
        const v = variantMap.get(item.variantId)!;
        const calculatedItem = pricingResult.items.find((pi) => pi.variantId === item.variantId)!;

        return {
          variantId: v.id,
          productName: v.product.name,
          variantLabel: v.optionValue || null,
          imageUrl: v.product.images[0]?.url || null,
          unitPrice: calculatedItem.effectivePrice,
          quantity: item.quantity,
          lineTotal: calculatedItem.lineTotal,
        };
      });

      // 10. Tạo bản ghi Order
      const phoneNormalized = normalizePhone(data.phone);
      const createdOrder = await this.repo.createOrderWithDetails(
        {
          code: orderCode,
          customerId: customer.id,
          recipientName: data.recipientName.trim(),
          phone: data.phone.trim(),
          phoneNormalized,
          address: data.address.trim(),
          note: data.note?.trim() || null,
          subtotal: pricingResult.subtotal,
          shippingFee: pricingResult.shippingFee,
          discountAmount: pricingResult.discountAmount,
          total: pricingResult.total,
          paymentMethod: data.paymentMethod as PaymentMethod,
          paymentStatus: "UNPAID",
          status: "PENDING",
          couponCode: pricingResult.couponCode,
        },
        itemsSnapshot,
        {
          fromStatus: null,
          toStatus: "PENDING",
          actorType: "CUSTOMER",
          note: "Khách hàng tạo đơn hàng qua website",
        },
        tx
      );

      if (data.idempotencyKey) {
        idempotencyKeyMap.set(data.idempotencyKey, {
          orderCode: createdOrder.code,
          expiresAt: Date.now() + 5 * 60 * 1000,
        });
      }

      logger.logOrderCreated(
        createdOrder.code,
        createdOrder.total,
        createdOrder.paymentMethod,
        createdOrder.phone
      );

      return createdOrder;
    });
  }

  /**
   * Lấy danh sách đơn hàng cho Admin kèm số lượng đếm theo trạng thái (Task 25)
   */
  async getOrderList(
    actor: CurrentActor,
    input: Partial<OrderFilterInput> = {}
  ): Promise<{
    items: AdminOrderListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    statusCounts: OrderStatusCountsDTO;
  }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem danh sách đơn hàng.");
    }

    const filter = orderFilterSchema.parse(input);

    const fromDate = filter.fromDate ? new Date(filter.fromDate) : undefined;
    const toDate = filter.toDate ? new Date(filter.toDate) : undefined;

    const [orderResult, statusCounts] = await Promise.all([
      this.repo.findOrders({
        status: filter.status as OrderStatus | "ALL",
        search: filter.search,
        fromDate,
        toDate,
        page: filter.page,
        pageSize: filter.pageSize,
      }),
      this.repo.countOrdersByStatus(),
    ]);

    const items: AdminOrderListItemDTO[] = orderResult.items.map((order) => {
      const firstItem = order.items[0];
      return {
        id: order.id,
        code: order.code,
        recipientName: order.recipientName,
        phone: order.phone,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        status: order.status,
        createdAt: order.createdAt,
        itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
        firstItemName: firstItem ? firstItem.productName : "Sản phẩm",
        firstItemImageUrl: firstItem?.imageUrl ?? null,
      };
    });

    return {
      items,
      total: orderResult.total,
      page: orderResult.page,
      pageSize: orderResult.pageSize,
      totalPages: orderResult.totalPages,
      statusCounts,
    };
  }

  /**
   * Lấy chi tiết đơn hàng cho Admin (Task 26)
   */
  async getOrderDetail(actor: CurrentActor, orderIdOrCode: string): Promise<OrderWithDetails> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem chi tiết đơn hàng.");
    }

    let order = await this.repo.findById(orderIdOrCode);
    if (!order) {
      order = await this.repo.findByCode(orderIdOrCode);
    }
    if (!order) {
      throw new NotFoundError("Không tìm thấy đơn hàng.");
    }

    return order;
  }

  /**
   * Đếm số lượng đơn hàng đang chờ xác nhận
   */
  async getPendingOrdersCount(): Promise<number> {
    return this.repo.countPendingOrders();
  }

  /**
   * Cập nhật trạng thái đơn hàng theo FSM 1 chiều nghiêm ngặt (Task 26).
   * - PENDING -> CONFIRMED: Trừ tồn kho + ghi InventoryLog (ORDER_CONFIRMED).
   * - CONFIRMED -> SHIPPING: Chuyển sang đang giao.
   * - SHIPPING -> DELIVERED: Hoàn tất giao hàng.
   * - PENDING/CONFIRMED/SHIPPING -> CANCELLED: Bắt buộc lý do; hoàn tồn kho nếu đã CONFIRMED/SHIPPING + ghi InventoryLog (ORDER_CANCELLED).
   */
  async updateOrderStatus(
    actor: CurrentActor,
    input: UpdateOrderStatusInput
  ): Promise<OrderWithDetails> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền cập nhật trạng thái đơn hàng.");
    }

    const validated = updateOrderStatusSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Thông tin chuyển trạng thái không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const { orderId, newStatus, note, cancelReason } = validated.data;

    return runInTransaction(async (tx) => {
      const order = await this.repo.findById(orderId, tx);
      if (!order) {
        throw new NotFoundError("Không tìm thấy đơn hàng.");
      }

      const currentStatus = order.status;

      // 1. Kiểm tra FSM 1 chiều hợp lệ
      if (currentStatus === "DELIVERED" || currentStatus === "CANCELLED") {
        throw new BusinessRuleError(
          `Đơn hàng đã ở trạng thái kết thúc (${currentStatus === "DELIVERED" ? "Đã giao" : "Đã hủy"}), không thể thay đổi.`,
          "ORDER_TERMINAL_STATE"
        );
      }

      if (newStatus === "CONFIRMED") {
        if (currentStatus !== "PENDING") {
          throw new BusinessRuleError(
            `Chỉ đơn hàng ở trạng thái "Chờ xác nhận" mới có thể chuyển sang "Đã xác nhận".`,
            "INVALID_STATE_TRANSITION"
          );
        }

        // Kiểm tra và trừ tồn kho từng sản phẩm trong đơn
        for (const item of order.items) {
          if (!item.variantId) continue;

          const variant = await this.inventoryRepo.findVariantById(item.variantId, tx);
          if (!variant) {
            throw new BusinessRuleError(
              `Không tìm thấy biến thể của sản phẩm "${item.productName}" để trừ tồn kho.`,
              "VARIANT_NOT_FOUND"
            );
          }

          if (variant.stockQty < item.quantity) {
            throw new BusinessRuleError(
              `Sản phẩm "${item.productName}" (${item.variantLabel || "Mặc định"}) không đủ tồn kho để xác nhận đơn (yêu cầu: ${item.quantity}, tồn kho hiện tại: ${variant.stockQty}).`,
              "INSUFFICIENT_STOCK"
            );
          }

          const beforeQty = variant.stockQty;
          const afterQty = beforeQty - item.quantity;

          // Cập nhật tồn kho biến thể
          await this.inventoryRepo.updateVariantStock(tx, variant.id, afterQty);
          // Đồng bộ Product.totalStock & Product.minPrice
          await this.inventoryRepo.updateProductTotalStockAndMinPrice(tx, variant.productId);

          // Ghi InventoryLog
          await this.inventoryRepo.createInventoryLog(tx, {
            variantId: variant.id,
            beforeQty,
            changeQty: -item.quantity,
            afterQty,
            reason: "ORDER_CONFIRMED",
            orderId: order.id,
            actorUserId: actor.userId,
          });
        }
      } else if (newStatus === "SHIPPING") {
        if (currentStatus !== "CONFIRMED") {
          throw new BusinessRuleError(
            `Chỉ đơn hàng ở trạng thái "Đã xác nhận" mới có thể chuyển sang "Đang giao".`,
            "INVALID_STATE_TRANSITION"
          );
        }
      } else if (newStatus === "DELIVERED") {
        if (currentStatus !== "SHIPPING") {
          throw new BusinessRuleError(
            `Chỉ đơn hàng ở trạng thái "Đang giao" mới có thể chuyển sang "Đã giao".`,
            "INVALID_STATE_TRANSITION"
          );
        }
      } else if (newStatus === "CANCELLED") {
        if (!cancelReason || cancelReason.trim().length === 0) {
          throw new ValidationError("Vui lòng nhập lý do hủy đơn hàng.");
        }

        // Nếu đơn đã xác nhận hoặc đang giao, cần hoàn trả tồn kho
        if (currentStatus === "CONFIRMED" || currentStatus === "SHIPPING") {
          for (const item of order.items) {
            if (!item.variantId) continue;

            const variant = await this.inventoryRepo.findVariantById(item.variantId, tx);
            if (variant) {
              const beforeQty = variant.stockQty;
              const afterQty = beforeQty + item.quantity;

              await this.inventoryRepo.updateVariantStock(tx, variant.id, afterQty);
              await this.inventoryRepo.updateProductTotalStockAndMinPrice(tx, variant.productId);

              await this.inventoryRepo.createInventoryLog(tx, {
                variantId: variant.id,
                beforeQty,
                changeQty: item.quantity,
                afterQty,
                reason: "ORDER_CANCELLED",
                orderId: order.id,
                actorUserId: actor.userId,
              });
            }
          }
        }
      }

      // 2. Cập nhật Order status & lý do hủy
      await this.repo.updateOrderStatus(order.id, newStatus, cancelReason?.trim() || null, tx);

      // 3. Ghi OrderStatusHistory
      const actorType: ActorType = actor.role === "OWNER" ? "OWNER" : actor.role === "STAFF" ? "STAFF" : "SYSTEM";
      const historyNote = cancelReason ? `Lý do hủy: ${cancelReason.trim()}` : note?.trim() || null;

      await this.repo.addStatusHistory(
        {
          orderId: order.id,
          fromStatus: currentStatus,
          toStatus: newStatus,
          actorUserId: actor.userId,
          actorType,
          note: historyNote,
        },
        tx
      );

      logger.logOrderStatusChanged(
        order.code,
        currentStatus,
        newStatus,
        actor.name || actorType
      );

      return (await this.repo.findById(order.id, tx))!;
    });
  }

  /**
   * Tra cứu đơn hàng cho khách vãng lai (Task 27)
   * Yêu cầu cả Mã đơn + SĐT, có rate limiting chống brute-force.
   */
  async trackGuestOrder(
    input: TrackOrderInput,
    clientIp: string = "guest"
  ): Promise<OrderWithDetails> {
    // 1. Rate limiting: Tối đa 15 lần tra cứu trong 1 phút theo IP
    const rateLimitRes = checkRateLimit(`order_track_${clientIp}`, {
      limit: 15,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      throw new BusinessRuleError(
        "Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau ít phút.",
        "RATE_LIMITED"
      );
    }

    const validated = trackOrderSchema.safeParse(input);
    if (!validated.success) {
      throw new ValidationError("Thông tin tra cứu không hợp lệ. Vui lòng kiểm tra lại mã đơn và số điện thoại.");
    }

    const { orderCode, phone } = validated.data;
    const phoneNormalized = normalizePhone(phone);

    // 2. Tìm đơn hàng theo cả mã đơn và SĐT chuẩn hóa
    const order = await this.repo.findByCodeAndPhone(orderCode, phoneNormalized);
    if (!order) {
      // Thông báo lỗi chung, không tiết lộ mã đơn có tồn tại hay không (Security requirement)
      throw new NotFoundError("Không tìm thấy đơn hàng phù hợp với thông tin đã nhập.");
    }

    return order;
  }

  /**
   * Khách hàng tự hủy đơn hàng khi đơn còn ở trạng thái Chờ xác nhận (Task 27)
   */
  async cancelGuestOrder(
    input: GuestCancelOrderInput,
    clientIp: string = "guest"
  ): Promise<OrderWithDetails> {
    const rateLimitRes = checkRateLimit(`guest_cancel_${clientIp}`, {
      limit: 10,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      throw new BusinessRuleError("Thao tác quá nhanh. Vui lòng thử lại sau.", "RATE_LIMITED");
    }

    const validated = guestCancelOrderSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Thông tin hủy đơn không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const { orderCode, phone, reason } = validated.data;
    const phoneNormalized = normalizePhone(phone);

    return runInTransaction(async (tx) => {
      const order = await this.repo.findByCodeAndPhone(orderCode, phoneNormalized, tx);
      if (!order) {
        throw new NotFoundError("Không tìm thấy đơn hàng phù hợp.");
      }

      if (order.status !== "PENDING") {
        throw new BusinessRuleError(
          "Đơn hàng đã được xác nhận hoặc đang giao, không thể tự hủy trên website. Vui lòng liên hệ trực tiếp hotline cửa hàng để được hỗ trợ.",
          "CANNOT_CANCEL_ORDER"
        );
      }

      // Cập nhật trạng thái sang CANCELLED
      await this.repo.updateOrderStatus(order.id, "CANCELLED", reason.trim(), tx);

      // Ghi lịch sử trạng thái
      await this.repo.addStatusHistory(
        {
          orderId: order.id,
          fromStatus: "PENDING",
          toStatus: "CANCELLED",
          actorType: "CUSTOMER",
          note: `Khách hàng tự hủy đơn: ${reason.trim()}`,
        },
        tx
      );

      logger.logOrderStatusChanged(
        order.code,
        "PENDING",
        "CANCELLED",
        "CUSTOMER (GUEST)"
      );

      return (await this.repo.findById(order.id, tx))!;
    });
  }

  /**
   * Lấy chi tiết đơn hàng theo mã đơn
   */
  async getOrderByCode(code: string): Promise<OrderWithDetails | null> {
    return this.repo.findByCode(code);
  }

  /**
   * Lấy chi tiết đơn hàng theo ID
   */
  async getOrderById(id: string): Promise<OrderWithDetails | null> {
    return this.repo.findById(id);
  }

  /**
   * Lấy danh sách đơn hàng của khách hàng theo số điện thoại chuẩn hóa
   */
  async getOrdersByPhone(phone: string): Promise<OrderWithDetails[]> {
    const phoneNormalized = normalizePhone(phone);
    if (!phoneNormalized) return [];
    return this.repo.findCustomerOrders(phoneNormalized);
  }
}

export const orderService = new OrderService();
