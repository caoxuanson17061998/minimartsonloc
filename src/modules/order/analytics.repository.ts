import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { OrderStatus } from "@prisma/client";

export interface DashboardMetricsResult {
  periodRevenue: number;
  prevPeriodRevenue: number;
  periodOrderCount: number;
  prevPeriodOrderCount: number;
  pendingOrdersCount: number;
  lowStockCount: number;
  totalProductsCount: number;
  dailyRevenue: Array<{
    date: string;
    label: string;
    revenue: number;
    orderCount: number;
  }>;
  topSellingProducts: Array<{
    productId: string;
    productName: string;
    imageUrl: string | null;
    quantitySold: number;
    revenue: number;
  }>;
  lowStockProducts: Array<{
    id: string;
    productName: string;
    variantLabel: string | null;
    stockQty: number;
    minPrice: number;
    imageUrl: string | null;
  }>;
}

export interface ReportsMetricsResult {
  totalRevenue: number;
  prevTotalRevenue: number;
  totalOrders: number;
  prevTotalOrders: number;
  deliveredOrdersCount: number;
  cancelledOrdersCount: number;
  aov: number; // Average Order Value
  prevAov: number;
  cancellationRate: number; // percentage (0-100)
  dailyStats: Array<{
    date: string;
    label: string;
    revenue: number;
    ordersCount: number;
    deliveredCount: number;
    cancelledCount: number;
  }>;
  paymentBreakdown: {
    cod: { count: number; revenue: number; percentage: number };
    sepay: { count: number; revenue: number; percentage: number };
  };
  statusBreakdown: Record<OrderStatus, number>;
  topProducts: Array<{
    productId: string;
    productName: string;
    categoryName: string;
    imageUrl: string | null;
    quantitySold: number;
    revenue: number;
    revenuePercentage: number;
  }>;
}

export class AnalyticsRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Lấy tổng hợp chỉ số cho Admin Dashboard
   */
  async getDashboardMetrics(
    startDate: Date,
    endDate: Date,
    prevStartDate: Date,
    prevEndDate: Date,
    lowStockThreshold: number = 5,
    tx?: PrismaTransactionClient
  ): Promise<DashboardMetricsResult> {
    const db = this.getDb(tx);

    // 1. Doanh thu kỳ hiện tại (chỉ tính đơn DELIVERED)
    const currentDeliveredOrders = await db.order.findMany({
      where: {
        status: "DELIVERED",
        createdAt: { gte: startDate, lte: endDate },
      },
      select: { total: true, createdAt: true },
    });

    const periodRevenue = currentDeliveredOrders.reduce((sum, o) => sum + o.total, 0);

    // 2. Doanh thu kỳ trước (chỉ tính đơn DELIVERED)
    const prevDeliveredOrders = await db.order.findMany({
      where: {
        status: "DELIVERED",
        createdAt: { gte: prevStartDate, lte: prevEndDate },
      },
      select: { total: true },
    });

    const prevPeriodRevenue = prevDeliveredOrders.reduce((sum, o) => sum + o.total, 0);

    // 3. Tổng số đơn hàng kỳ này & kỳ trước
    const [periodOrderCount, prevPeriodOrderCount, pendingOrdersCount, totalProductsCount] =
      await Promise.all([
        db.order.count({
          where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        db.order.count({
          where: { createdAt: { gte: prevStartDate, lte: prevEndDate } },
        }),
        db.order.count({
          where: { status: "PENDING" },
        }),
        db.product.count(),
      ]);

    // 4. Sản phẩm & biến thể sắp hết hàng hoặc hết hàng
    const lowStockVariants = await db.productVariant.findMany({
      where: {
        stockQty: { lte: lowStockThreshold },
      },
      include: {
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
      orderBy: { stockQty: "asc" },
      take: 10,
    });

    const lowStockCount = await db.productVariant.count({
      where: { stockQty: { lte: lowStockThreshold } },
    });

    const lowStockProducts = lowStockVariants.map((v) => ({
      id: v.id,
      productName: v.product.name,
      variantLabel: v.optionValue,
      stockQty: v.stockQty,
      minPrice: v.price,
      imageUrl: v.product.images[0]?.url || null,
    }));

    // 5. Thống kê doanh thu theo từng ngày
    // Tạo danh sách các ngày trong khoảng
    const dayMap = new Map<string, { label: string; revenue: number; orderCount: number }>();
    const cur = new Date(startDate);
    while (cur <= endDate) {
      const yyyy = cur.getFullYear();
      const mm = String(cur.getMonth() + 1).padStart(2, "0");
      const dd = String(cur.getDate()).padStart(2, "0");
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const label = `${dd}/${mm}`;
      dayMap.set(dateKey, { label, revenue: 0, orderCount: 0 });
      cur.setDate(cur.getDate() + 1);
    }

    // Điền doanh thu các đơn DELIVERED
    for (const ord of currentDeliveredOrders) {
      const yyyy = ord.createdAt.getFullYear();
      const mm = String(ord.createdAt.getMonth() + 1).padStart(2, "0");
      const dd = String(ord.createdAt.getDate()).padStart(2, "0");
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const entry = dayMap.get(dateKey);
      if (entry) {
        entry.revenue += ord.total;
      }
    }

    // Đếm tổng số đơn tất cả trạng thái theo ngày
    const allOrdersInPeriod = await db.order.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      select: { createdAt: true },
    });

    for (const ord of allOrdersInPeriod) {
      const yyyy = ord.createdAt.getFullYear();
      const mm = String(ord.createdAt.getMonth() + 1).padStart(2, "0");
      const dd = String(ord.createdAt.getDate()).padStart(2, "0");
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const entry = dayMap.get(dateKey);
      if (entry) {
        entry.orderCount += 1;
      }
    }

    const dailyRevenue = Array.from(dayMap.entries()).map(([date, val]) => ({
      date,
      label: val.label,
      revenue: val.revenue,
      orderCount: val.orderCount,
    }));

    // 6. Top 5 sản phẩm bán chạy (từ OrderItem của đơn DELIVERED trong kỳ)
    const orderItemsInPeriod = await db.orderItem.findMany({
      where: {
        order: {
          status: "DELIVERED",
          createdAt: { gte: startDate, lte: endDate },
        },
      },
      include: {
        variant: {
          select: { productId: true },
        },
      },
    });

    const productSalesMap = new Map<
      string,
      { productId: string; productName: string; imageUrl: string | null; quantitySold: number; revenue: number }
    >();

    for (const item of orderItemsInPeriod) {
      const key = item.productName;
      const existing = productSalesMap.get(key) || {
        productId: item.variant?.productId || item.id,
        productName: item.productName,
        imageUrl: item.imageUrl,
        quantitySold: 0,
        revenue: 0,
      };
      existing.quantitySold += item.quantity;
      existing.revenue += item.lineTotal;
      if (!existing.imageUrl && item.imageUrl) {
        existing.imageUrl = item.imageUrl;
      }
      productSalesMap.set(key, existing);
    }

    const topSellingProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.quantitySold - a.quantitySold || b.revenue - a.revenue)
      .slice(0, 5);

    return {
      periodRevenue,
      prevPeriodRevenue,
      periodOrderCount,
      prevPeriodOrderCount,
      pendingOrdersCount,
      lowStockCount,
      totalProductsCount,
      dailyRevenue,
      topSellingProducts,
      lowStockProducts,
    };
  }

  /**
   * Lấy dữ liệu chi tiết cho trang Báo cáo kinh doanh (/admin/bao-cao)
   */
  async getReportsMetrics(
    startDate: Date,
    endDate: Date,
    prevStartDate: Date,
    prevEndDate: Date,
    tx?: PrismaTransactionClient
  ): Promise<ReportsMetricsResult> {
    const db = this.getDb(tx);

    // Lấy tất cả đơn hàng trong kỳ hiện tại với projection tối ưu
    const currentOrders = await db.order.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      select: {
        id: true,
        status: true,
        total: true,
        paymentMethod: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            productName: true,
            imageUrl: true,
            quantity: true,
            lineTotal: true,
            variant: {
              select: {
                productId: true,
                product: {
                  select: {
                    category: {
                      select: { name: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    // Lấy tất cả đơn hàng trong kỳ trước
    const prevOrders = await db.order.findMany({
      where: { createdAt: { gte: prevStartDate, lte: prevEndDate } },
      select: { total: true, status: true },
    });

    // Doanh thu chỉ tính các đơn DELIVERED
    const deliveredOrders = currentOrders.filter((o) => o.status === "DELIVERED");
    const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

    const prevDeliveredOrders = prevOrders.filter((o) => o.status === "DELIVERED");
    const prevTotalRevenue = prevDeliveredOrders.reduce((sum, o) => sum + o.total, 0);

    const totalOrders = currentOrders.length;
    const prevTotalOrders = prevOrders.length;
    const deliveredOrdersCount = deliveredOrders.length;
    const cancelledOrdersCount = currentOrders.filter((o) => o.status === "CANCELLED").length;

    const aov = deliveredOrdersCount > 0 ? Math.round(totalRevenue / deliveredOrdersCount) : 0;
    const prevAov =
      prevDeliveredOrders.length > 0 ? Math.round(prevTotalRevenue / prevDeliveredOrders.length) : 0;

    const cancellationRate =
      totalOrders > 0 ? Math.round((cancelledOrdersCount / totalOrders) * 1000) / 10 : 0;

    // Phân bổ phương thức thanh toán
    let codCount = 0;
    let codRevenue = 0;
    let sepayCount = 0;
    let sepayRevenue = 0;

    for (const ord of deliveredOrders) {
      if (ord.paymentMethod === "COD") {
        codCount++;
        codRevenue += ord.total;
      } else if (ord.paymentMethod === "SEPAY") {
        sepayCount++;
        sepayRevenue += ord.total;
      }
    }

    const totalDeliveredRevenue = totalRevenue || 1; // tránh chia cho 0
    const paymentBreakdown = {
      cod: {
        count: codCount,
        revenue: codRevenue,
        percentage: Math.round((codRevenue / totalDeliveredRevenue) * 100),
      },
      sepay: {
        count: sepayCount,
        revenue: sepayRevenue,
        percentage: Math.round((sepayRevenue / totalDeliveredRevenue) * 100),
      },
    };

    // Phân bổ trạng thái đơn
    const statusBreakdown: Record<OrderStatus, number> = {
      PENDING: 0,
      CONFIRMED: 0,
      SHIPPING: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    for (const ord of currentOrders) {
      statusBreakdown[ord.status] = (statusBreakdown[ord.status] || 0) + 1;
    }

    // Thống kê theo từng ngày
    const dayMap = new Map<
      string,
      { label: string; revenue: number; ordersCount: number; deliveredCount: number; cancelledCount: number }
    >();

    const cur = new Date(startDate);
    while (cur <= endDate) {
      const yyyy = cur.getFullYear();
      const mm = String(cur.getMonth() + 1).padStart(2, "0");
      const dd = String(cur.getDate()).padStart(2, "0");
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const label = `${dd}/${mm}`;
      dayMap.set(dateKey, {
        label,
        revenue: 0,
        ordersCount: 0,
        deliveredCount: 0,
        cancelledCount: 0,
      });
      cur.setDate(cur.getDate() + 1);
    }

    for (const ord of currentOrders) {
      const yyyy = ord.createdAt.getFullYear();
      const mm = String(ord.createdAt.getMonth() + 1).padStart(2, "0");
      const dd = String(ord.createdAt.getDate()).padStart(2, "0");
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const entry = dayMap.get(dateKey);
      if (entry) {
        entry.ordersCount++;
        if (ord.status === "DELIVERED") {
          entry.revenue += ord.total;
          entry.deliveredCount++;
        } else if (ord.status === "CANCELLED") {
          entry.cancelledCount++;
        }
      }
    }

    const dailyStats = Array.from(dayMap.entries()).map(([date, val]) => ({
      date,
      label: val.label,
      revenue: val.revenue,
      ordersCount: val.ordersCount,
      deliveredCount: val.deliveredCount,
      cancelledCount: val.cancelledCount,
    }));

    // Bảng top sản phẩm bán chạy
    const productSalesMap = new Map<
      string,
      {
        productId: string;
        productName: string;
        categoryName: string;
        imageUrl: string | null;
        quantitySold: number;
        revenue: number;
      }
    >();

    for (const ord of deliveredOrders) {
      for (const item of ord.items) {
        const key = item.productName;
        const existing = productSalesMap.get(key) || {
          productId: item.variant?.productId || item.id,
          productName: item.productName,
          categoryName: item.variant?.product?.category?.name || "Đồ gia dụng",
          imageUrl: item.imageUrl,
          quantitySold: 0,
          revenue: 0,
        };
        existing.quantitySold += item.quantity;
        existing.revenue += item.lineTotal;
        if (!existing.imageUrl && item.imageUrl) {
          existing.imageUrl = item.imageUrl;
        }
        productSalesMap.set(key, existing);
      }
    }

    const topProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.revenue - a.revenue || b.quantitySold - a.quantitySold)
      .map((p) => ({
        ...p,
        revenuePercentage:
          totalRevenue > 0 ? Math.round((p.revenue / totalRevenue) * 1000) / 10 : 0,
      }));

    return {
      totalRevenue,
      prevTotalRevenue,
      totalOrders,
      prevTotalOrders,
      deliveredOrdersCount,
      cancelledOrdersCount,
      aov,
      prevAov,
      cancellationRate,
      dailyStats,
      paymentBreakdown,
      statusBreakdown,
      topProducts,
    };
  }
}

export const analyticsRepository = new AnalyticsRepository();
