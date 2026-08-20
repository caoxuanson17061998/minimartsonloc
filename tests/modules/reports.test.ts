import { describe, it, expect, beforeEach, vi } from "vitest";
import { AnalyticsService } from "@/modules/order/analytics.service";
import type { AnalyticsRepository, ReportsMetricsResult } from "@/modules/order/analytics.repository";
import type { SettingsRepository } from "@/modules/settings/repository";
import type { CurrentActor } from "@/lib/actor";

describe("AnalyticsService — Reports (Task 31)", () => {
  let analyticsService: AnalyticsService;
  let mockRepo: Partial<AnalyticsRepository>;
  let mockSettingsRepo: Partial<SettingsRepository>;

  const ownerActor: CurrentActor = {
    userId: "user-1",
    email: "owner@sonloc.vn",
    phone: "0912345678",
    name: "Chủ Cửa Hàng",
    role: "OWNER",
    status: "ACTIVE",
    isAuthenticated: true,
  };

  const staffActor: CurrentActor = {
    userId: "user-2",
    email: "staff@sonloc.vn",
    phone: "0987654321",
    name: "Nhân Viên",
    role: "STAFF",
    status: "ACTIVE",
    isAuthenticated: true,
  };

  const mockReportData: ReportsMetricsResult = {
    totalRevenue: 24000000,
    prevTotalRevenue: 20000000,
    totalOrders: 100,
    prevTotalOrders: 80,
    deliveredOrdersCount: 80,
    cancelledOrdersCount: 5,
    aov: 300000,
    prevAov: 250000,
    cancellationRate: 5.0,
    dailyStats: [
      {
        date: "2026-08-10",
        label: "10/08",
        revenue: 12000000,
        ordersCount: 40,
        deliveredCount: 38,
        cancelledCount: 2,
      },
    ],
    paymentBreakdown: {
      cod: { count: 50, revenue: 15000000, percentage: 63 },
      sepay: { count: 30, revenue: 9000000, percentage: 37 },
    },
    statusBreakdown: {
      PENDING: 5,
      CONFIRMED: 5,
      SHIPPING: 10,
      DELIVERED: 80,
      CANCELLED: 5,
    },
    topProducts: [
      {
        productId: "p1",
        productName: "Nồi chiên không dầu 5L",
        categoryName: "Đồ điện gia dụng",
        imageUrl: "/img/p1.jpg",
        quantitySold: 25,
        revenue: 12500000,
        revenuePercentage: 52.1,
      },
    ],
  };

  beforeEach(() => {
    mockRepo = {
      getReportsMetrics: vi.fn().mockResolvedValue(mockReportData),
    };
    mockSettingsRepo = {
      getStoreSettings: vi.fn().mockResolvedValue({ id: 1 } as any),
    };

    analyticsService = new AnalyticsService(
      mockRepo as AnalyticsRepository,
      mockSettingsRepo as SettingsRepository
    );
  });

  it("should generate comprehensive report for OWNER", async () => {
    const report = await analyticsService.getReportsData(
      { period: "30days" },
      ownerActor
    );

    expect(report.period).toBe("30days");
    expect(report.summary.totalRevenue).toBe(24000000);
    expect(report.summary.revenueGrowth).toBe(20); // (24 - 20)/20 * 100
    expect(report.summary.aov).toBe(300000);
    expect(report.summary.aovGrowth).toBe(20);
    expect(report.summary.cancellationRate).toBe(5.0);

    // Breakdown verifications
    expect(report.paymentBreakdown.cod.revenue).toBe(15000000);
    expect(report.paymentBreakdown.sepay.revenue).toBe(9000000);
    expect(report.statusBreakdown.DELIVERED).toBe(80);
    expect(report.topProducts[0].productName).toBe("Nồi chiên không dầu 5L");
  });

  it("should strictly reject STAFF access to reports", async () => {
    await expect(
      analyticsService.getReportsData({ period: "7days" }, staffActor)
    ).rejects.toThrow("Chỉ Chủ cửa hàng (OWNER) mới có quyền xem báo cáo kinh doanh.");
  });

  it("should support custom date range", async () => {
    const report = await analyticsService.getReportsData(
      {
        period: "custom",
        from: "2026-08-01",
        to: "2026-08-15",
      },
      ownerActor
    );

    expect(report.period).toBe("custom");
    expect(mockRepo.getReportsMetrics).toHaveBeenCalled();
  });
});
