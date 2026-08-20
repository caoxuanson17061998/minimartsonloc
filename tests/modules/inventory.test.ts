import { describe, it, expect, vi, beforeEach } from "vitest";
import { InventoryService } from "@/modules/inventory/inventory.service";
import { InventoryRepository } from "@/modules/inventory/inventory.repository";
import { SettingsRepository } from "@/modules/settings/repository";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    return fn({} as any);
  }),
}));

describe("InventoryService (Task 13)", () => {
  let repo: InventoryRepository;
  let settingsRepo: SettingsRepository;
  let service: InventoryService;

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

  const mockVariant = {
    id: "var-1",
    productId: "prod-1",
    optionValue: "5.2L",
    price: 1650000,
    salePrice: 1450000,
    stockQty: 10,
    isDefault: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    product: {
      id: "prod-1",
      name: "Nồi chiên không dầu Lock&Lock",
      nameNormalized: "noi chien khong dau lock&lock",
      slug: "noi-chien-khong-dau-locklock",
      categoryId: "cat-1",
      isVisible: true,
      minPrice: 1450000,
      totalStock: 10,
      category: {
        id: "cat-1",
        name: "Đồ điện gia dụng",
        slug: "do-dien-gia-dung",
      },
      images: [
        {
          id: "img-1",
          productId: "prod-1",
          url: "https://example.com/noi.jpg",
          sortOrder: 0,
          createdAt: new Date(),
        },
      ],
    },
  };

  const mockSettings = {
    id: 1,
    storeName: "Minimart Sơn Lộc",
    logoUrl: null,
    phone: "0912345678",
    address: "123 Phố Sơn Lộc, Hà Nội",
    openingHours: "8:00 - 22:00",
    shippingFee: 30000,
    freeShippingThreshold: 500000,
    lowStockThreshold: 5,
    codEnabled: true,
    sepayEnabled: true,
    shippingPolicy: null,
    returnPolicy: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    repo = {
      findInventoryItems: vi.fn().mockResolvedValue({
        items: [mockVariant],
        total: 1,
        page: 1,
        pageSize: 20,
        totalPages: 1,
      }),
      getInventoryStats: vi.fn().mockResolvedValue({
        totalVariants: 1,
        outOfStockCount: 0,
        lowStockCount: 0,
        inStockCount: 1,
      }),
      findVariantById: vi.fn().mockResolvedValue(mockVariant),
      updateVariantStock: vi.fn().mockResolvedValue({ ...mockVariant, stockQty: 15 }),
      updateProductTotalStockAndMinPrice: vi.fn().mockResolvedValue(mockVariant.product),
      createInventoryLog: vi.fn().mockResolvedValue({
        id: "log-1",
        variantId: "var-1",
        beforeQty: 10,
        changeQty: 5,
        afterQty: 15,
        reason: "MANUAL",
        actorUserId: "staff-1",
        orderId: null,
        createdAt: new Date(),
      }),
      findInventoryLogs: vi.fn().mockResolvedValue([
        {
          id: "log-1",
          variantId: "var-1",
          beforeQty: 10,
          changeQty: 5,
          afterQty: 15,
          reason: "MANUAL",
          orderId: null,
          actorUser: {
            id: "staff-1",
            name: "Staff 1",
            email: "staff@sonloc.vn",
          },
          createdAt: new Date(),
        },
      ]),
    } as unknown as InventoryRepository;

    settingsRepo = {
      getStoreSettings: vi.fn().mockResolvedValue(mockSettings),
    } as unknown as SettingsRepository;

    service = new InventoryService(repo, settingsRepo);
  });

  describe("getInventoryList", () => {
    it("should return inventory items with calculated stockStatus and lowStockThreshold", async () => {
      const result = await service.getInventoryList(staffActor, { page: 1, pageSize: 20 });
      expect(result.items).toHaveLength(1);
      expect(result.items[0]).toMatchObject({
        variantId: "var-1",
        productName: "Nồi chiên không dầu Lock&Lock",
        stockQty: 10,
        stockStatus: "IN_STOCK",
      });
      expect(result.lowStockThreshold).toBe(5);
    });

    it("should correctly compute stockStatus: OUT_OF_STOCK, LOW_STOCK, IN_STOCK", async () => {
      (repo.findInventoryItems as any).mockResolvedValue({
        items: [
          { ...mockVariant, id: "var-out", stockQty: 0 },
          { ...mockVariant, id: "var-low", stockQty: 3 },
          { ...mockVariant, id: "var-in", stockQty: 12 },
        ],
        total: 3,
        page: 1,
        pageSize: 20,
        totalPages: 1,
      });

      const result = await service.getInventoryList(staffActor);
      expect(result.items[0].stockStatus).toBe("OUT_OF_STOCK");
      expect(result.items[1].stockStatus).toBe("LOW_STOCK");
      expect(result.items[2].stockStatus).toBe("IN_STOCK");
    });

    it("should normalize search query removing vietnamese tones", async () => {
      await service.getInventoryList(staffActor, { search: "Nồi Chiên" });
      expect(repo.findInventoryItems).toHaveBeenCalledWith(
        expect.objectContaining({
          search: "noi chien",
        }),
        5
      );
    });

    it("should throw ForbiddenError if unauthenticated or without permissions", async () => {
      await expect(service.getInventoryList(unauthActor)).rejects.toThrow(ForbiddenError);
    });
  });

  describe("updateStock inline edit", () => {
    it("should update variant stock, sync total stock, and record InventoryLog (reason: MANUAL)", async () => {
      const result = await service.updateStock(staffActor, {
        variantId: "var-1",
        newQty: 15,
        reason: "MANUAL",
      });

      expect(result).toEqual({
        variantId: "var-1",
        beforeQty: 10,
        afterQty: 15,
        changeQty: 5,
        stockStatus: "IN_STOCK",
      });

      expect(repo.updateVariantStock).toHaveBeenCalledWith(expect.anything(), "var-1", 15);
      expect(repo.updateProductTotalStockAndMinPrice).toHaveBeenCalledWith(expect.anything(), "prod-1");
      expect(repo.createInventoryLog).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          variantId: "var-1",
          beforeQty: 10,
          changeQty: 5,
          afterQty: 15,
          reason: "MANUAL",
          actorUserId: "staff-1",
        })
      );
    });

    it("should throw ValidationError if newQty is negative", async () => {
      await expect(
        service.updateStock(staffActor, {
          variantId: "var-1",
          newQty: -5,
          reason: "MANUAL",
        })
      ).rejects.toThrow(ValidationError);
    });

    it("should throw NotFoundError if variant does not exist", async () => {
      (repo.findVariantById as any).mockResolvedValue(null);

      await expect(
        service.updateStock(staffActor, {
          variantId: "var-not-exist",
          newQty: 10,
          reason: "MANUAL",
        })
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("getVariantLogs", () => {
    it("should return history logs with actor user info", async () => {
      const logs = await service.getVariantLogs(staffActor, "var-1");
      expect(logs).toHaveLength(1);
      expect(logs[0]).toMatchObject({
        variantId: "var-1",
        beforeQty: 10,
        changeQty: 5,
        afterQty: 15,
        reason: "MANUAL",
        actorUserName: "Staff 1",
      });
    });
  });
});
