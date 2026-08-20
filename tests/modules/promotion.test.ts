import { describe, it, expect, vi, beforeEach } from "vitest";
import { PromotionService, computeDerivedStatus, toPromotionDTO } from "@/modules/promotion/promotion.service";
import { PromotionRepository } from "@/modules/promotion/promotion.repository";
import { ForbiddenError, ValidationError, BusinessRuleError, NotFoundError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";
import type { PromotionWithTargets } from "@/modules/promotion/types";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    return fn({} as any);
  }),
}));

describe("PromotionService (Task 14)", () => {
  let repo: PromotionRepository;
  let service: PromotionService;

  const staffActor: CurrentActor = {
    userId: "staff-1",
    email: "staff@sonloc.vn",
    name: "Staff 1",
    role: "STAFF",
    status: "ACTIVE",
    isAuthenticated: true,
    isLocked: false,
  };

  const unauthActor: CurrentActor = {
    userId: null,
    email: null,
    name: null,
    role: null,
    status: null,
    isAuthenticated: false,
    isLocked: false,
  };

  const now = new Date("2026-08-20T12:00:00Z");
  const pastDate = new Date("2026-08-01T00:00:00Z");
  const futureDate = new Date("2026-08-30T23:59:59Z");
  const farFutureDate = new Date("2026-09-30T23:59:59Z");

  const mockPromotion: PromotionWithTargets = {
    id: "promo-1",
    name: "Mừng Lễ 2/9",
    discountType: "PERCENT",
    discountValue: 15,
    scope: "ORDER",
    couponCode: "QUOCKHANH",
    minOrderValue: 200000,
    maxUses: 100,
    usedCount: 10,
    startAt: pastDate,
    endAt: futureDate,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    targets: [],
  };

  beforeEach(() => {
    repo = {
      findPromotions: vi.fn().mockResolvedValue({
        items: [mockPromotion],
        total: 1,
        page: 1,
        pageSize: 20,
        totalPages: 1,
      }),
      getPromotionStats: vi.fn().mockResolvedValue({
        total: 1,
        activeCount: 1,
        upcomingCount: 0,
        expiredCount: 0,
      }),
      findById: vi.fn().mockImplementation(async (id) => (id === "promo-1" ? mockPromotion : null)),
      findByCouponCode: vi.fn().mockImplementation(async (code) =>
        code === "QUOCKHANH" ? mockPromotion : null
      ),
      createPromotion: vi.fn().mockImplementation(async (data) => ({
        id: "new-promo-id",
        ...data,
        usedCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        targets: [],
      })),
      updatePromotion: vi.fn().mockImplementation(async (id, data) => ({
        id,
        ...mockPromotion,
        ...data,
      })),
      deletePromotion: vi.fn().mockResolvedValue({ id: "promo-1" }),
      toggleActive: vi.fn().mockImplementation(async (id, isActive) => ({
        ...mockPromotion,
        id,
        isActive,
      })),
      findActivePromotionsForPricing: vi.fn().mockResolvedValue([mockPromotion]),
    } as unknown as PromotionRepository;

    service = new PromotionService(repo);
  });

  describe("computeDerivedStatus", () => {
    it("should return ACTIVE when within date range, active, and under maxUses", () => {
      const status = computeDerivedStatus(pastDate, futureDate, true, 100, 10, now);
      expect(status).toBe("ACTIVE");
    });

    it("should return UPCOMING when startAt is in the future", () => {
      const status = computeDerivedStatus(futureDate, farFutureDate, true, 100, 0, now);
      expect(status).toBe("UPCOMING");
    });

    it("should return EXPIRED when endAt is in the past", () => {
      const status = computeDerivedStatus(pastDate, new Date("2026-08-10T00:00:00Z"), true, 100, 0, now);
      expect(status).toBe("EXPIRED");
    });

    it("should return EXPIRED when usedCount reaches maxUses", () => {
      const status = computeDerivedStatus(pastDate, futureDate, true, 50, 50, now);
      expect(status).toBe("EXPIRED");
    });

    it("should return EXPIRED when isActive is false", () => {
      const status = computeDerivedStatus(pastDate, futureDate, false, 100, 0, now);
      expect(status).toBe("EXPIRED");
    });
  });

  describe("getPromotionList", () => {
    it("should return promotions with calculated derivedStatus", async () => {
      const result = await service.getPromotionList(staffActor);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].name).toBe("Mừng Lễ 2/9");
      expect(result.items[0].couponCode).toBe("QUOCKHANH");
      expect(result.items[0].derivedStatus).toBe("ACTIVE");
    });

    it("should throw ForbiddenError if unauthenticated caller", async () => {
      await expect(service.getPromotionList(unauthActor)).rejects.toThrow(ForbiddenError);
    });
  });

  describe("createPromotion", () => {
    it("should create a valid order promotion with coupon code", async () => {
      const result = await service.createPromotion(staffActor, {
        name: "Giảm 10% đơn hàng",
        discountType: "PERCENT",
        discountValue: 10,
        scope: "ORDER",
        couponCode: "GIAM10",
        minOrderValue: 100000,
        startAt: new Date("2026-09-01T00:00:00Z"),
        endAt: new Date("2026-09-10T00:00:00Z"),
        isActive: true,
        targetCategoryIds: [],
        targetProductIds: [],
      });

      expect(result.name).toBe("Giảm 10% đơn hàng");
      expect(repo.createPromotion).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Giảm 10% đơn hàng",
          couponCode: "GIAM10",
        }),
        expect.anything()
      );
    });

    it("should throw BusinessRuleError if couponCode already exists", async () => {
      await expect(
        service.createPromotion(staffActor, {
          name: "Trùng mã",
          discountType: "PERCENT",
          discountValue: 10,
          scope: "ORDER",
          couponCode: "QUOCKHANH", // already exists
          startAt: new Date("2026-09-01T00:00:00Z"),
          endAt: new Date("2026-09-10T00:00:00Z"),
          isActive: true,
          targetCategoryIds: [],
          targetProductIds: [],
        })
      ).rejects.toThrow(BusinessRuleError);
    });

    it("should throw ValidationError if percent discount exceeds 100%", async () => {
      await expect(
        service.createPromotion(staffActor, {
          name: "Lỗi phần trăm",
          discountType: "PERCENT",
          discountValue: 150, // > 100
          scope: "ORDER",
          startAt: new Date("2026-09-01T00:00:00Z"),
          endAt: new Date("2026-09-10T00:00:00Z"),
          isActive: true,
          targetCategoryIds: [],
          targetProductIds: [],
        })
      ).rejects.toThrow(ValidationError);
    });

    it("should throw ValidationError if scope is CATEGORY but no category is selected", async () => {
      await expect(
        service.createPromotion(staffActor, {
          name: "Lỗi thiếu danh mục",
          discountType: "FIXED",
          discountValue: 20000,
          scope: "CATEGORY",
          targetCategoryIds: [], // Empty!
          targetProductIds: [],
          startAt: new Date("2026-09-01T00:00:00Z"),
          endAt: new Date("2026-09-10T00:00:00Z"),
          isActive: true,
        })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe("toggleActive & deletePromotion", () => {
    it("should toggle isActive status", async () => {
      const result = await service.toggleActive(staffActor, "promo-1", false);
      expect(result.isActive).toBe(false);
      expect(repo.toggleActive).toHaveBeenCalledWith("promo-1", false, expect.anything());
    });

    it("should delete promotion", async () => {
      const result = await service.deletePromotion(staffActor, "promo-1");
      expect(result.id).toBe("promo-1");
      expect(repo.deletePromotion).toHaveBeenCalledWith("promo-1", expect.anything());
    });

    it("should throw NotFoundError if deleting non-existent promotion", async () => {
      await expect(service.deletePromotion(staffActor, "promo-not-exist")).rejects.toThrow(NotFoundError);
    });
  });
});
