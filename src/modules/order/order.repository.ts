import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { generateOrderCode } from "@/shared/order-code";
import type {
  OrderWithDetails,
  OrderFilterParams,
  OrderStatusCountsDTO,
} from "./types";

export interface CreateOrderRepoInput {
  code: string;
  customerId: string;
  recipientName: string;
  phone: string;
  phoneNormalized: string;
  address: string;
  note?: string | null;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  couponCode?: string | null;
}

export interface CreateOrderItemRepoInput {
  variantId?: string | null;
  productName: string;
  variantLabel?: string | null;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CreateStatusHistoryRepoInput {
  fromStatus?: OrderStatus | null;
  toStatus: OrderStatus;
  actorUserId?: string | null;
  actorType?: "OWNER" | "STAFF" | "CUSTOMER" | "SYSTEM";
  note?: string | null;
}

export class OrderRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Tạo đơn hàng mới kèm OrderItems và OrderStatusHistory
   */
  async createOrderWithDetails(
    orderData: CreateOrderRepoInput,
    itemsData: CreateOrderItemRepoInput[],
    historyData: CreateStatusHistoryRepoInput,
    tx: PrismaTransactionClient
  ): Promise<OrderWithDetails> {
    const db = tx;

    const createdOrder = await db.order.create({
      data: {
        code: orderData.code,
        customerId: orderData.customerId,
        recipientName: orderData.recipientName,
        phone: orderData.phone,
        phoneNormalized: orderData.phoneNormalized,
        address: orderData.address,
        note: orderData.note ?? null,
        subtotal: orderData.subtotal,
        shippingFee: orderData.shippingFee,
        discountAmount: orderData.discountAmount,
        total: orderData.total,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: orderData.paymentStatus,
        status: orderData.status,
        couponCode: orderData.couponCode ?? null,
        items: {
          create: itemsData.map((item) => ({
            variantId: item.variantId || null,
            productName: item.productName,
            variantLabel: item.variantLabel || null,
            imageUrl: item.imageUrl || null,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
        },
        statusHistories: {
          create: {
            fromStatus: historyData.fromStatus ?? null,
            toStatus: historyData.toStatus,
            actorUserId: historyData.actorUserId ?? null,
            actorType: historyData.actorType ?? "CUSTOMER",
            note: historyData.note ?? null,
          },
        },
      },
      include: {
        items: true,
        statusHistories: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return createdOrder;
  }

  /**
   * Tìm đơn hàng theo mã đơn (e.g. SL260820-001)
   */
  async findByCode(
    code: string,
    tx?: PrismaTransactionClient
  ): Promise<OrderWithDetails | null> {
    const db = this.getDb(tx);
    return db.order.findUnique({
      where: { code: code.trim() },
      include: {
        items: true,
        statusHistories: {
          orderBy: { createdAt: "asc" },
          include: {
            actorUser: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Tìm đơn hàng theo ID
   */
  async findById(
    id: string,
    tx?: PrismaTransactionClient
  ): Promise<OrderWithDetails | null> {
    const db = this.getDb(tx);
    return db.order.findUnique({
      where: { id },
      include: {
        items: true,
        statusHistories: {
          orderBy: { createdAt: "asc" },
          include: {
            actorUser: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Tìm đơn hàng theo mã và SĐT chuẩn hóa (dành cho tra cứu khách vãng lai)
   */
  async findByCodeAndPhone(
    code: string,
    phoneNormalized: string,
    tx?: PrismaTransactionClient
  ): Promise<OrderWithDetails | null> {
    const db = this.getDb(tx);
    return db.order.findFirst({
      where: {
        code: code.trim(),
        phoneNormalized: phoneNormalized.trim(),
      },
      include: {
        items: true,
        statusHistories: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  }

  /**
   * Lấy danh sách đơn hàng theo SĐT chuẩn hoá (dành cho lịch sử khách hàng)
   */
  async findCustomerOrders(
    phoneNormalized: string,
    tx?: PrismaTransactionClient
  ): Promise<OrderWithDetails[]> {
    const db = this.getDb(tx);
    return db.order.findMany({
      where: {
        phoneNormalized: phoneNormalized.trim(),
      },
      include: {
        items: true,
        statusHistories: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  /**
   * Đếm số lượng đơn hàng được tạo trong một ngày cụ thể
   */
  async countOrdersInDay(
    date: Date = new Date(),
    tx?: PrismaTransactionClient
  ): Promise<number> {
    const db = this.getDb(tx);
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return db.order.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  /**
   * Sinh mã đơn hàng duy nhất cho ngày hiện tại (SLyymmdd-xxx)
   * Tự động kiểm tra trùng mã và tăng số thứ tự cho đến khi tìm được mã chưa tồn tại.
   */
  async generateNextOrderCode(
    date: Date = new Date(),
    tx?: PrismaTransactionClient
  ): Promise<string> {
    const db = this.getDb(tx);
    const count = await this.countOrdersInDay(date, tx);
    let seq = count + 1;

    // Loop to guarantee no collisions even under high concurrency
    while (true) {
      const candidate = generateOrderCode(date, seq);
      const existing = await db.order.findUnique({
        where: { code: candidate },
        select: { id: true },
      });
      if (!existing) {
        return candidate;
      }
      seq++;
    }
  }

  /**
   * Đếm số lượng đơn hàng đang chờ xác nhận (PENDING)
   */
  async countPendingOrders(tx?: PrismaTransactionClient): Promise<number> {
    const db = this.getDb(tx);
    return db.order.count({
      where: {
        status: "PENDING",
      },
    });
  }

  /**
   * Đếm số lượng đơn hàng theo từng trạng thái
   */
  async countOrdersByStatus(tx?: PrismaTransactionClient): Promise<OrderStatusCountsDTO> {
    const db = this.getDb(tx);
    const counts = await db.order.groupBy({
      by: ["status"],
      _count: {
        _all: true,
      },
    });

    const statusMap: Record<string, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    let total = 0;
    for (const c of counts) {
      statusMap[c.status] = c._count._all;
      total += c._count._all;
    }

    return {
      ALL: total,
      PENDING: statusMap.PENDING,
      CONFIRMED: statusMap.CONFIRMED,
      SHIPPING: statusMap.SHIPPING,
      DELIVERED: statusMap.DELIVERED,
      CANCELLED: statusMap.CANCELLED,
    };
  }

  /**
   * Tìm danh sách đơn hàng cho Admin với bộ lọc & phân trang
   */
  async findOrders(
    filter: OrderFilterParams = {},
    tx?: PrismaTransactionClient
  ): Promise<{
    items: OrderWithDetails[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = this.getDb(tx);
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, Math.min(100, filter.pageSize ?? 20));
    const skip = (page - 1) * pageSize;

    const where: Prisma.OrderWhereInput = {};

    if (filter.status && filter.status !== "ALL") {
      where.status = filter.status;
    }

    if (filter.search) {
      const search = filter.search.trim();
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { recipientName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { phoneNormalized: { contains: search } },
      ];
    }

    if (filter.fromDate || filter.toDate) {
      where.createdAt = {};
      if (filter.fromDate) {
        where.createdAt.gte = filter.fromDate;
      }
      if (filter.toDate) {
        where.createdAt.lte = filter.toDate;
      }
    }

    const [items, total] = await Promise.all([
      db.order.findMany({
        where,
        include: {
          items: true,
          statusHistories: {
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: pageSize,
      }),
      db.order.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  /**
   * Cập nhật trạng thái đơn và lý do hủy nếu có
   */
  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    cancelReason?: string | null,
    tx?: PrismaTransactionClient
  ): Promise<Order> {
    const db = this.getDb(tx);
    return db.order.update({
      where: { id: orderId },
      data: {
        status,
        cancelReason: cancelReason !== undefined ? cancelReason : undefined,
      },
    });
  }

  /**
   * Đổi phương thức thanh toán sang COD
   */
  async updatePaymentMethod(
    orderId: string,
    paymentMethod: PaymentMethod,
    tx?: PrismaTransactionClient
  ): Promise<Order> {
    const db = this.getDb(tx);
    return db.order.update({
      where: { id: orderId },
      data: { paymentMethod },
    });
  }

  /**
   * Cập nhật trạng thái thanh toán
   */
  async updateOrderPaymentStatus(
    orderId: string,
    paymentStatus: PaymentStatus,
    tx?: PrismaTransactionClient
  ): Promise<Order> {
    const db = this.getDb(tx);
    return db.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });
  }

  /**
   * Thêm lịch sử trạng thái đơn hàng
   */
  async addStatusHistory(
    history: {
      orderId: string;
      fromStatus?: OrderStatus | null;
      toStatus: OrderStatus;
      actorUserId?: string | null;
      actorType?: "OWNER" | "STAFF" | "CUSTOMER" | "SYSTEM";
      note?: string | null;
    },
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    return db.orderStatusHistory.create({
      data: {
        orderId: history.orderId,
        fromStatus: history.fromStatus ?? null,
        toStatus: history.toStatus,
        actorUserId: history.actorUserId ?? null,
        actorType: history.actorType ?? "SYSTEM",
        note: history.note ?? null,
      },
    });
  }
}

export const orderRepository = new OrderRepository();
