import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { StoreSettings, UserStatus } from "@prisma/client";
import type { StoreSettingsInput, CreateStaffInput } from "./schema";
import type { StaffUserItem } from "./types";

export class SettingsRepository {
  /**
   * Lấy cấu hình cửa hàng (Bảng 1 dòng id = 1)
   */
  async getStoreSettings(tx?: PrismaTransactionClient): Promise<StoreSettings> {
    const db = tx ?? prisma;
    let settings = await db.storeSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      settings = await db.storeSettings.create({
        data: { id: 1 },
      });
    }

    return settings;
  }

  /**
   * Cập nhật cấu hình cửa hàng
   */
  async updateStoreSettings(
    data: StoreSettingsInput,
    tx?: PrismaTransactionClient
  ): Promise<StoreSettings> {
    const db = tx ?? prisma;
    return db.storeSettings.upsert({
      where: { id: 1 },
      update: {
        storeName: data.storeName,
        logoUrl: data.logoUrl || null,
        phone: data.phone,
        address: data.address,
        openingHours: data.openingHours,
        shippingFee: data.shippingFee,
        freeShippingThreshold: data.freeShippingThreshold,
        lowStockThreshold: data.lowStockThreshold,
        codEnabled: data.codEnabled,
        sepayEnabled: data.sepayEnabled,
        shippingPolicy: data.shippingPolicy || null,
        returnPolicy: data.returnPolicy || null,
      },
      create: {
        id: 1,
        storeName: data.storeName,
        logoUrl: data.logoUrl || null,
        phone: data.phone,
        address: data.address,
        openingHours: data.openingHours,
        shippingFee: data.shippingFee,
        freeShippingThreshold: data.freeShippingThreshold,
        lowStockThreshold: data.lowStockThreshold,
        codEnabled: data.codEnabled,
        sepayEnabled: data.sepayEnabled,
        shippingPolicy: data.shippingPolicy || null,
        returnPolicy: data.returnPolicy || null,
      },
    });
  }

  /**
   * Lấy danh sách nhân viên (Role = STAFF)
   */
  async findStaffUsers(tx?: PrismaTransactionClient): Promise<StaffUserItem[]> {
    const db = tx ?? prisma;
    return db.user.findMany({
      where: { role: "STAFF" },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Tìm người dùng theo Email
   */
  async findUserByEmail(email: string, tx?: PrismaTransactionClient) {
    const db = tx ?? prisma;
    return db.user.findUnique({
      where: { email },
    });
  }

  /**
   * Tìm người dùng theo ID
   */
  async findUserById(id: string, tx?: PrismaTransactionClient) {
    const db = tx ?? prisma;
    return db.user.findUnique({
      where: { id },
    });
  }

  /**
   * Tạo tài khoản nhân viên mới
   */
  async createStaffUser(
    data: CreateStaffInput & { passwordHash: string },
    tx?: PrismaTransactionClient
  ) {
    const db = tx ?? prisma;
    return db.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        passwordHash: data.passwordHash,
        role: "STAFF",
        status: "ACTIVE",
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  }

  /**
   * Cập nhật trạng thái người dùng (ACTIVE / LOCKED)
   */
  async updateUserStatus(
    id: string,
    status: UserStatus,
    tx?: PrismaTransactionClient
  ) {
    const db = tx ?? prisma;
    return db.user.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });
  }

  /**
   * Xóa tài khoản nhân viên
   */
  async deleteStaffUser(id: string, tx?: PrismaTransactionClient) {
    const db = tx ?? prisma;
    return db.user.delete({
      where: { id },
    });
  }
}

export const settingsRepository = new SettingsRepository();
