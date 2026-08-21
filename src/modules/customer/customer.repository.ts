import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Customer, Prisma } from "@prisma/client";
import type { CustomerFilterParams, CustomerListItemDTO, CustomerDetailDTO } from "./types";

export class CustomerRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Tìm khách hàng theo số điện thoại đã chuẩn hoá (unique)
   */
  async findByPhoneNormalized(
    phoneNormalized: string,
    tx?: PrismaTransactionClient
  ): Promise<Customer | null> {
    const db = this.getDb(tx);
    return db.customer.findUnique({
      where: { phoneNormalized },
    });
  }

  /**
   * Tìm khách hàng theo ID
   */
  async findById(id: string, tx?: PrismaTransactionClient): Promise<Customer | null> {
    const db = this.getDb(tx);
    return db.customer.findUnique({
      where: { id },
    });
  }

  /**
   * Tìm khách hàng theo userId liên kết
   */
  async findByUserId(userId: string, tx?: PrismaTransactionClient): Promise<Customer | null> {
    const db = this.getDb(tx);
    return db.customer.findUnique({
      where: { userId },
    });
  }

  /**
   * Lấy chi tiết khách hàng và toàn bộ lịch sử đơn hàng theo userId
   */
  async findCustomerWithOrdersByUserId(
    userId: string,
    tx?: PrismaTransactionClient
  ): Promise<CustomerDetailDTO | null> {
    const db = this.getDb(tx);
    const customer = await db.customer.findUnique({
      where: { userId },
      include: {
        orders: {
          include: {
            items: true,
            statusHistories: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!customer) return null;

    const deliveredOrders = customer.orders.filter((o) => o.status === "DELIVERED");
    const totalSpent = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

    return {
      id: customer.id,
      name: customer.name,
      phoneNormalized: customer.phoneNormalized,
      lastAddress: customer.lastAddress,
      totalSpent,
      deliveredOrderCount: deliveredOrders.length,
      totalOrderCount: customer.orders.length,
      createdAt: customer.createdAt,
      orders: customer.orders,
    };
  }

  /**
   * Lấy chi tiết khách hàng và toàn bộ đơn hàng theo customerId
   */
  async findCustomerDetailById(
    customerId: string,
    tx?: PrismaTransactionClient
  ): Promise<CustomerDetailDTO | null> {
    const db = this.getDb(tx);
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        orders: {
          include: {
            items: true,
            statusHistories: {
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!customer) return null;

    const deliveredOrders = customer.orders.filter((o) => o.status === "DELIVERED");
    const totalSpent = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

    return {
      id: customer.id,
      name: customer.name,
      phoneNormalized: customer.phoneNormalized,
      lastAddress: customer.lastAddress,
      totalSpent,
      deliveredOrderCount: deliveredOrders.length,
      totalOrderCount: customer.orders.length,
      createdAt: customer.createdAt,
      orders: customer.orders,
    };
  }

  /**
   * Lấy danh sách khách hàng cho Admin có tổng hợp số đơn và tổng chi tiêu
   */
  async findCustomers(
    filter: CustomerFilterParams = {},
    tx?: PrismaTransactionClient
  ): Promise<{
    items: CustomerListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = this.getDb(tx);
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, Math.min(100, filter.pageSize ?? 20));

    const where: Prisma.CustomerWhereInput = {};

    if (filter.search) {
      const search = filter.search.trim();
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phoneNormalized: { contains: search } },
      ];
    }

    const customers = await db.customer.findMany({
      where,
      include: {
        orders: {
          select: {
            id: true,
            total: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    // Tính toán số liệu tổng hợp (P5.3 - Tổng chi tiêu chỉ tính các đơn Đã giao)
    const aggregated: CustomerListItemDTO[] = customers.map((c) => {
      const deliveredOrders = c.orders.filter((o) => o.status === "DELIVERED");
      const totalSpent = deliveredOrders.reduce((sum, o) => sum + o.total, 0);
      const sortedDates = c.orders.map((o) => o.createdAt).sort((a, b) => b.getTime() - a.getTime());
      const lastOrderDate = sortedDates.length > 0 ? sortedDates[0] : null;

      return {
        id: c.id,
        name: c.name,
        phoneNormalized: c.phoneNormalized,
        lastAddress: c.lastAddress,
        orderCount: c.orders.length,
        totalSpent,
        lastOrderDate,
        createdAt: c.createdAt,
      };
    });

    // Sắp xếp
    if (filter.sortBy === "orders_desc") {
      aggregated.sort((a, b) => b.orderCount - a.orderCount);
    } else if (filter.sortBy === "created_desc") {
      aggregated.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } else {
      // Mặc định: total_spent_desc
      aggregated.sort((a, b) => b.totalSpent - a.totalSpent);
    }

    const total = aggregated.length;
    const skip = (page - 1) * pageSize;
    const items = aggregated.slice(skip, skip + pageSize);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  /**
   * Tạo khách hàng mới
   */
  async createCustomer(
    data: {
      name: string;
      phoneNormalized: string;
      lastAddress?: string;
      userId?: string;
    },
    tx?: PrismaTransactionClient
  ): Promise<Customer> {
    const db = this.getDb(tx);
    return db.customer.create({
      data: {
        name: data.name.trim(),
        phoneNormalized: data.phoneNormalized,
        lastAddress: data.lastAddress?.trim() || null,
        userId: data.userId || null,
      },
    });
  }

  /**
   * Cập nhật thông tin khách hàng
   */
  async updateCustomer(
    id: string,
    data: Partial<{
      name: string;
      lastAddress: string | null;
      userId: string | null;
    }>,
    tx?: PrismaTransactionClient
  ): Promise<Customer> {
    const db = this.getDb(tx);
    return db.customer.update({
      where: { id },
      data,
    });
  }

  /**
   * Tìm User theo số điện thoại (chuẩn hoá hoặc gốc)
   */
  async findUserByPhone(
    phoneNormalized: string,
    rawPhone?: string,
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    const orConditions: Prisma.UserWhereInput[] = [{ phone: phoneNormalized }];
    if (rawPhone && rawPhone !== phoneNormalized) {
      orConditions.push({ phone: rawPhone });
    }

    return db.user.findFirst({
      where: {
        OR: orConditions,
      },
    });
  }

  /**
   * Tạo tài khoản User mới cho khách hàng
   */
  async createUser(
    data: {
      name: string;
      phone: string;
      passwordHash: string;
      role: "CUSTOMER";
      status: "ACTIVE";
    },
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    return db.user.create({
      data: {
        name: data.name.trim(),
        phone: data.phone,
        passwordHash: data.passwordHash,
        role: data.role,
        status: data.status,
      },
    });
  }

  /**
   * Cập nhật họ tên User
   */
  async updateUserName(
    userId: string,
    name: string,
    tx?: PrismaTransactionClient
  ) {
    const db = this.getDb(tx);
    return db.user.update({
      where: { id: userId },
      data: { name: name.trim() },
    });
  }
}

export const customerRepository = new CustomerRepository();

