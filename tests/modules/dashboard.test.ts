import { describe, it, expect, beforeEach, vi } from "vitest";
import { AnalyticsService } from "@/modules/order/analytics.service";
import type { AnalyticsRepository, DashboardMetricsResult } from "@/modules/order/analytics.repository";
import type { SettingsRepository } from "@/modules/settings/repository";
import type { CurrentActor } from "@/lib/actor";

describe("AnalyticsService — Dashboard (Task 30)", () => {
  let analyticsService: AnalyticsService;
  let mockRepo: Partial<AnalyticsRepository>;
  let mockSettingsRepo: Partial<SettingsRepository>;

  const ownerActor: CurrentActor = {
    userId: "user-1",
    email: "owner@sonloc.vn",
    name: "Chủ Cửa Hàng",
    role: "OWNER",
    status: "ACTIVE",
    isLocked: false,
    isAuthenticated: true,
  };

  const staffActor: CurrentActor = {
    userId: "user-2",
    email: "staff@sonloc.vn",
    name: "Nhân Viên",
    role: "STAFF",
    status: "ACTIVE",
    isLocked: false,
    isAuthenticated: true,
  };

  const mockMetrics: DashboardMetricsResult = {
    periodRevenue: 15000000,
    prevPeriodRevenue: 10000000,
    periodOrderCount: 50,
    prevPeriodOrderCount: 40,
    pendingOrdersCount: 5,
    lowStockCount: 3,
    totalProductsCount: 20,
    dailyRevenue: [
      { date: "2026-08-15", label: "15/08", revenue: 5000000, orderCount: 15 },
      { date: "2026-08-16", label: "16/08", revenue: 10000000, orderCount: 35 },
    ],
    topSellingProducts: [
      {
        productId: "p1",
        productName: "Nồi chiên không dầu",
        imageUrl: "/img/p1.jpg",
        quantitySold: 20,
        revenue: 10000000,
      },
    ],
    lowStockProducts: [
      {
        id: "v1",
        productName: "Chảo chống dính",
        variantLabel: "28cm",
        stockQty: 2,
        minPrice: 250000,
        imageUrl: "/img/p2.jpg",
      },
    ],
  };

  beforeEach(() => {
    mockRepo = {
      getDashboardMetrics: vi.fn().mockResolvedValue(mockMetrics),
    };
    mockSettingsRepo = {
      getStoreSettings: vi.fn().mockResolvedValue({
        id: 1,
        storeName: "Minimart Sonloc",
        lowStockThreshold: 5,
      } as any),
    };

    analyticsService = new AnalyticsService(
      mockRepo as AnalyticsRepository,
      mockSettingsRepo as SettingsRepository
    );
  });

  it("should return full financial analytics for OWNER", async () => {
    const data = await analyticsService.getDashboardData("7days", ownerActor);

    expect(data.isOwner).toBe(true);
    expect(data.isEmptyStore).toBe(false);
    expect(data.metrics.periodRevenue).toBe(15000000);
    expect(data.metrics.prevPeriodRevenue).toBe(10000000);
    expect(data.metrics.revenueGrowthPercent).toBe(50); // (15 - 10)/10 * 100
    expect(data.metrics.periodOrderCount).toBe(50);
    expect(data.metrics.pendingOrdersCount).toBe(5);
    expect(data.metrics.lowStockCount).toBe(3);

    // Revenue in charts & top products should be visible to OWNER
    expect(data.dailyRevenue[0].revenue).toBe(5000000);
    expect(data.topSellingProducts[0].revenue).toBe(10000000);
  });

  it("should hide revenue figures from STAFF role", async () => {
    const data = await analyticsService.getDashboardData("7days", staffActor);

    expect(data.isOwner).toBe(false);
    expect(data.metrics.periodRevenue).toBeNull();
    expect(data.metrics.prevPeriodRevenue).toBeNull();
    expect(data.metrics.revenueGrowthPercent).toBeNull();

    // STAFF still sees operational order & stock numbers
    expect(data.metrics.periodOrderCount).toBe(50);
    expect(data.metrics.pendingOrdersCount).toBe(5);
    expect(data.metrics.lowStockCount).toBe(3);

    // Daily revenue chart values and top selling product revenue should be masked/null
    expect(data.dailyRevenue[0].revenue).toBeNull();
    expect(data.dailyRevenue[0].orderCount).toBe(15);
    expect(data.topSellingProducts[0].revenue).toBeNull();
    expect(data.topSellingProducts[0].quantitySold).toBe(20);
  });

  it("should detect empty store when totalProductsCount is 0", async () => {
    mockRepo.getDashboardMetrics = vi.fn().mockResolvedValue({
      ...mockMetrics,
      totalProductsCount: 0,
      periodRevenue: 0,
      prevPeriodRevenue: 0,
      periodOrderCount: 0,
      prevPeriodOrderCount: 0,
    });

    const data = await analyticsService.getDashboardData("today", ownerActor);
    expect(data.isEmptyStore).toBe(true);
  });

  it("should reject unauthenticated or non-staff users", async () => {
    const guestActor: CurrentActor = {
      role: "CUSTOMER",
      status: "ACTIVE",
      isAuthenticated: false,
      isLocked: false,
      userId: null,
      email: null,
      name: null,
    };

    await expect(analyticsService.getDashboardData("7days", guestActor)).rejects.toThrow(
      "Bạn không có quyền truy cập trang quản trị."
    );
  });
});
