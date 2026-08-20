import { describe, it, expect, vi, beforeEach } from "vitest";
import { SettingsService } from "@/modules/settings/service";
import { SettingsRepository } from "@/modules/settings/repository";
import { ForbiddenError, ValidationError, BusinessRuleError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

describe("SettingsService", () => {
  let repo: SettingsRepository;
  let service: SettingsService;

  const ownerActor: CurrentActor = {
    userId: "owner-1",
    email: "admin@sonloc.vn",
    name: "Sơn Lộc Owner",
    role: "OWNER",
    status: "ACTIVE",
    isAuthenticated: true,
    isLocked: false,
  };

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

  const defaultMockSettings = {
    id: 1,
    storeName: "Minimart Sơn Lộc",
    logoUrl: null,
    phone: "0912345678",
    address: "123 Đường Gia Dụng",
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

  beforeEach(() => {
    repo = {
      getStoreSettings: vi.fn().mockResolvedValue(defaultMockSettings),
      updateStoreSettings: vi.fn().mockImplementation(async (data) => ({
        ...defaultMockSettings,
        ...data,
      })),
      findStaffUsers: vi.fn().mockResolvedValue([]),
      findUserByEmail: vi.fn().mockResolvedValue(null),
      findUserById: vi.fn().mockResolvedValue(null),
      createStaffUser: vi.fn().mockImplementation(async (data) => ({
        id: "new-staff-1",
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: "STAFF",
        status: "ACTIVE",
        createdAt: new Date(),
      })),
      updateUserStatus: vi.fn().mockImplementation(async (id, status) => ({
        id,
        status,
      })),
      deleteStaffUser: vi.fn().mockResolvedValue({ id: "staff-1" }),
    } as unknown as SettingsRepository;

    service = new SettingsService(repo);
  });

  describe("getSettings", () => {
    it("should return store settings", async () => {
      const result = await service.getSettings();
      expect(result.storeName).toBe("Minimart Sơn Lộc");
      expect(repo.getStoreSettings).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateSettings", () => {
    it("should allow OWNER to update settings with valid input", async () => {
      const updateData = {
        storeName: "Minimart Sơn Lộc Mới",
        phone: "0988776655",
        address: "456 Đường Mới, Q1",
        openingHours: "7:00 - 22:00",
        shippingFee: 25000,
        freeShippingThreshold: 600000,
        lowStockThreshold: 3,
        codEnabled: true,
        sepayEnabled: true,
      };

      const result = await service.updateSettings(ownerActor, updateData);
      expect(result.storeName).toBe("Minimart Sơn Lộc Mới");
      expect(result.shippingFee).toBe(25000);
      expect(repo.updateStoreSettings).toHaveBeenCalled();
    });

    it("should throw ForbiddenError if actor is STAFF", async () => {
      await expect(
        service.updateSettings(staffActor, {
          storeName: "Test",
          phone: "0912345678",
          address: "Address",
          openingHours: "Hours",
          shippingFee: 30000,
          freeShippingThreshold: 500000,
          lowStockThreshold: 5,
          codEnabled: true,
          sepayEnabled: true,
        })
      ).rejects.toThrow(ForbiddenError);
    });

    it("should throw ForbiddenError if unauthenticated", async () => {
      await expect(
        service.updateSettings(unauthActor, {
          storeName: "Test",
          phone: "0912345678",
          address: "Address",
          openingHours: "Hours",
          shippingFee: 30000,
          freeShippingThreshold: 500000,
          lowStockThreshold: 5,
          codEnabled: true,
          sepayEnabled: true,
        })
      ).rejects.toThrow(ForbiddenError);
    });

    it("should throw ValidationError if both COD and SePay are disabled", async () => {
      await expect(
        service.updateSettings(ownerActor, {
          storeName: "Test Shop",
          phone: "0912345678",
          address: "Test Address",
          openingHours: "8:00 - 22:00",
          shippingFee: 30000,
          freeShippingThreshold: 500000,
          lowStockThreshold: 5,
          codEnabled: false,
          sepayEnabled: false,
        })
      ).rejects.toThrow(ValidationError);
    });
  });

  describe("Staff Management", () => {
    it("should allow OWNER to create a new staff with hashed password", async () => {
      const result = await service.createStaff(ownerActor, {
        name: "Nguyễn Văn Nhân Viên",
        email: "nhanvien1@sonloc.vn",
        phone: "0911223344",
        password: "password123",
      });

      expect(result.email).toBe("nhanvien1@sonloc.vn");
      expect(repo.createStaffUser).toHaveBeenCalled();
    });

    it("should throw BusinessRuleError if staff email already exists", async () => {
      (repo.findUserByEmail as any).mockResolvedValue({ id: "user-exists", email: "existing@sonloc.vn" });

      await expect(
        service.createStaff(ownerActor, {
          name: "Trùng Email",
          email: "existing@sonloc.vn",
          password: "password123",
        })
      ).rejects.toThrow(BusinessRuleError);
    });

    it("should allow OWNER to toggle staff status between ACTIVE and LOCKED", async () => {
      (repo.findUserById as any).mockResolvedValue({
        id: "staff-1",
        name: "Nhân viên A",
        role: "STAFF",
        status: "ACTIVE",
      });

      const result = await service.toggleStaffStatus(ownerActor, "staff-1", "LOCKED");
      expect(result.status).toBe("LOCKED");
      expect(repo.updateUserStatus).toHaveBeenCalledWith("staff-1", "LOCKED");
    });

    it("should throw BusinessRuleError when attempting to lock an OWNER", async () => {
      (repo.findUserById as any).mockResolvedValue({
        id: "owner-1",
        name: "Chủ shop",
        role: "OWNER",
        status: "ACTIVE",
      });

      await expect(
        service.toggleStaffStatus(ownerActor, "owner-1", "LOCKED")
      ).rejects.toThrow(BusinessRuleError);
    });
  });
});
