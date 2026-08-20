import { analyticsRepository, AnalyticsRepository } from "./analytics.repository";
import { settingsRepository, SettingsRepository } from "@/modules/settings/repository";
import { ForbiddenError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

export type DashboardPeriod = "today" | "7days" | "30days" | "month";
export type ReportPeriod = "7days" | "30days" | "month" | "last_month" | "custom";

export interface DashboardResponseDTO {
  period: DashboardPeriod;
  isOwner: boolean;
  isEmptyStore: boolean;
  metrics: {
    periodRevenue: number | null; // null if STAFF
    prevPeriodRevenue: number | null;
    revenueGrowthPercent: number | null;
    periodOrderCount: number;
    prevPeriodOrderCount: number;
    orderGrowthPercent: number;
    pendingOrdersCount: number;
    lowStockCount: number;
  };
  dailyRevenue: Array<{
    date: string;
    label: string;
    revenue: number | null;
    orderCount: number;
  }>;
  topSellingProducts: Array<{
    productId: string;
    productName: string;
    imageUrl: string | null;
    quantitySold: number;
    revenue: number | null; // null if STAFF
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

export class AnalyticsService {
  constructor(
    private readonly repo: AnalyticsRepository = analyticsRepository,
    private readonly settingsRepo: SettingsRepository = settingsRepository
  ) {}

  /**
   * Tính toán khoảng thời gian (start, end, prevStart, prevEnd)
   */
  private calculateDateRange(
    period: DashboardPeriod | ReportPeriod,
    customFrom?: string,
    customTo?: string,
    now: Date = new Date()
  ): { startDate: Date; endDate: Date; prevStartDate: Date; prevEndDate: Date } {
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    let start = new Date(now);
    start.setHours(0, 0, 0, 0);

    let prevStart = new Date(now);
    let prevEnd = new Date(now);

    if (period === "today") {
      // Hôm nay: 00:00 - 23:59
      // Kỳ trước: Hôm qua 00:00 - 23:59
      prevStart.setDate(start.getDate() - 1);
      prevStart.setHours(0, 0, 0, 0);
      prevEnd.setDate(start.getDate() - 1);
      prevEnd.setHours(23, 59, 59, 999);
    } else if (period === "7days") {
      // 7 ngày qua: now - 6 ngày đến now
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      // Kỳ trước: 7 ngày trước đó
      prevEnd = new Date(start);
      prevEnd.setDate(prevEnd.getDate() - 1);
      prevEnd.setHours(23, 59, 59, 999);
      prevStart = new Date(prevEnd);
      prevStart.setDate(prevStart.getDate() - 6);
      prevStart.setHours(0, 0, 0, 0);
    } else if (period === "30days") {
      // 30 ngày qua
      start.setDate(end.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      prevEnd = new Date(start);
      prevEnd.setDate(prevEnd.getDate() - 1);
      prevEnd.setHours(23, 59, 59, 999);
      prevStart = new Date(prevEnd);
      prevStart.setDate(prevStart.getDate() - 29);
      prevStart.setHours(0, 0, 0, 0);
    } else if (period === "month") {
      // Tháng này: từ ngày 1 đến hiện tại
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      // Kỳ trước: cùng khoảng thời gian của tháng trước
      const daysPassed = now.getDate();
      prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      prevEnd = new Date(now.getFullYear(), now.getMonth() - 1, daysPassed, 23, 59, 59, 999);
    } else if (period === "last_month") {
      // Tháng trước trọn vẹn
      prevEnd = new Date(now.getFullYear(), now.getMonth() - 2, 0, 23, 59, 59, 999);
      prevStart = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0, 0);
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      end.setTime(new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999).getTime());
    } else if (period === "custom" && customFrom && customTo) {
      start = new Date(customFrom);
      start.setHours(0, 0, 0, 0);
      end.setTime(new Date(customTo).getTime());
      end.setHours(23, 59, 59, 999);

      const durationMs = end.getTime() - start.getTime();
      prevEnd = new Date(start.getTime() - 1);
      prevStart = new Date(prevEnd.getTime() - durationMs);
    }

    return { startDate: start, endDate: end, prevStartDate: prevStart, prevEndDate: prevEnd };
  }

  private calculateGrowth(current: number, previous: number): number {
    if (previous === 0) {
      return current > 0 ? 100 : 0;
    }
    return Math.round(((current - previous) / previous) * 1000) / 10;
  }

  /**
   * Lấy dữ liệu cho Admin Dashboard (Task 30)
   */
  async getDashboardData(
    periodStr: string = "7days",
    actor: CurrentActor,
    now: Date = new Date()
  ): Promise<DashboardResponseDTO> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền truy cập trang quản trị.");
    }

    const validPeriods: DashboardPeriod[] = ["today", "7days", "30days", "month"];
    const period = validPeriods.includes(periodStr as DashboardPeriod)
      ? (periodStr as DashboardPeriod)
      : "7days";

    const isOwner = actor.role === "OWNER";
    const settings = await this.settingsRepo.getStoreSettings();
    const lowStockThreshold = settings?.lowStockThreshold ?? 5;

    const { startDate, endDate, prevStartDate, prevEndDate } = this.calculateDateRange(
      period,
      undefined,
      undefined,
      now
    );

    const raw = await this.repo.getDashboardMetrics(
      startDate,
      endDate,
      prevStartDate,
      prevEndDate,
      lowStockThreshold
    );

    const isEmptyStore = raw.totalProductsCount === 0;

    const revenueGrowthPercent = isOwner
      ? this.calculateGrowth(raw.periodRevenue, raw.prevPeriodRevenue)
      : null;

    const orderGrowthPercent = this.calculateGrowth(
      raw.periodOrderCount,
      raw.prevPeriodOrderCount
    );

    return {
      period,
      isOwner,
      isEmptyStore,
      metrics: {
        periodRevenue: isOwner ? raw.periodRevenue : null,
        prevPeriodRevenue: isOwner ? raw.prevPeriodRevenue : null,
        revenueGrowthPercent,
        periodOrderCount: raw.periodOrderCount,
        prevPeriodOrderCount: raw.prevPeriodOrderCount,
        orderGrowthPercent,
        pendingOrdersCount: raw.pendingOrdersCount,
        lowStockCount: raw.lowStockCount,
      },
      dailyRevenue: raw.dailyRevenue.map((d) => ({
        date: d.date,
        label: d.label,
        revenue: isOwner ? d.revenue : null,
        orderCount: d.orderCount,
      })),
      topSellingProducts: raw.topSellingProducts.map((p) => ({
        productId: p.productId,
        productName: p.productName,
        imageUrl: p.imageUrl,
        quantitySold: p.quantitySold,
        revenue: isOwner ? p.revenue : null,
      })),
      lowStockProducts: raw.lowStockProducts,
    };
  }

  /**
   * Lấy dữ liệu cho trang Báo cáo kinh doanh (Task 31 - Chỉ OWNER)
   */
  async getReportsData(
    params: {
      period?: string;
      from?: string;
      to?: string;
    },
    actor: CurrentActor,
    now: Date = new Date()
  ) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ Chủ cửa hàng (OWNER) mới có quyền xem báo cáo kinh doanh.");
    }

    const period = (params.period || "7days") as ReportPeriod;
    const { startDate, endDate, prevStartDate, prevEndDate } = this.calculateDateRange(
      period,
      params.from,
      params.to,
      now
    );

    const raw = await this.repo.getReportsMetrics(
      startDate,
      endDate,
      prevStartDate,
      prevEndDate
    );

    const revenueGrowth = this.calculateGrowth(raw.totalRevenue, raw.prevTotalRevenue);
    const ordersGrowth = this.calculateGrowth(raw.totalOrders, raw.prevTotalOrders);
    const aovGrowth = this.calculateGrowth(raw.aov, raw.prevAov);

    return {
      period,
      dateRange: {
        from: startDate.toISOString().split("T")[0],
        to: endDate.toISOString().split("T")[0],
      },
      summary: {
        totalRevenue: raw.totalRevenue,
        prevTotalRevenue: raw.prevTotalRevenue,
        revenueGrowth,
        totalOrders: raw.totalOrders,
        prevTotalOrders: raw.prevTotalOrders,
        ordersGrowth,
        deliveredOrdersCount: raw.deliveredOrdersCount,
        cancelledOrdersCount: raw.cancelledOrdersCount,
        aov: raw.aov,
        prevAov: raw.prevAov,
        aovGrowth,
        cancellationRate: raw.cancellationRate,
      },
      dailyStats: raw.dailyStats,
      paymentBreakdown: raw.paymentBreakdown,
      statusBreakdown: raw.statusBreakdown,
      topProducts: raw.topProducts,
    };
  }
}

export const analyticsService = new AnalyticsService();
