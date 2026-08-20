import bcrypt from "bcryptjs";
import { settingsRepository, SettingsRepository } from "./repository";
import {
  storeSettingsSchema,
  createStaffSchema,
  type StoreSettingsInput,
  type CreateStaffInput,
} from "./schema";
import {
  ForbiddenError,
  ValidationError,
  BusinessRuleError,
  NotFoundError,
} from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";
import type { UserStatus } from "@prisma/client";

export class SettingsService {
  constructor(private readonly repo: SettingsRepository = settingsRepository) {}

  /**
   * Lấy cấu hình cửa hàng (Public hoặc Admin đọc)
   */
  async getSettings() {
    return this.repo.getStoreSettings();
  }

  /**
   * Cập nhật cấu hình cửa hàng (Chỉ OWNER)
   */
  async updateSettings(actor: CurrentActor, input: StoreSettingsInput) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ chủ cửa hàng (OWNER) mới có quyền thay đổi cài đặt.");
    }

    const validated = storeSettingsSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu cài đặt không hợp lệ.";
      throw new ValidationError(firstError);
    }

    return this.repo.updateStoreSettings(validated.data);
  }

  /**
   * Lấy danh sách nhân viên (Chỉ OWNER)
   */
  async getStaffUsers(actor: CurrentActor) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ chủ cửa hàng mới có quyền xem danh sách nhân viên.");
    }

    return this.repo.findStaffUsers();
  }

  /**
   * Tạo nhân viên mới (Chỉ OWNER)
   */
  async createStaff(actor: CurrentActor, input: CreateStaffInput) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ chủ cửa hàng mới có quyền thêm nhân viên.");
    }

    const validated = createStaffSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Thông tin nhân viên không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const existingUser = await this.repo.findUserByEmail(validated.data.email);
    if (existingUser) {
      throw new BusinessRuleError("Email này đã được sử dụng bởi tài khoản khác.", "EMAIL_ALREADY_EXISTS");
    }

    const passwordHash = await bcrypt.hash(validated.data.password, 10);

    return this.repo.createStaffUser({
      ...validated.data,
      passwordHash,
    });
  }

  /**
   * Tạm khóa hoặc mở khóa tài khoản nhân viên (Chỉ OWNER)
   */
  async toggleStaffStatus(actor: CurrentActor, userId: string, nextStatus: UserStatus) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ chủ cửa hàng mới có quyền thay đổi trạng thái nhân viên.");
    }

    const targetUser = await this.repo.findUserById(userId);
    if (!targetUser) {
      throw new NotFoundError("Không tìm thấy tài khoản nhân viên.");
    }

    if (targetUser.role === "OWNER") {
      throw new BusinessRuleError("Không thể khóa tài khoản Chủ cửa hàng.", "CANNOT_LOCK_OWNER");
    }

    return this.repo.updateUserStatus(userId, nextStatus);
  }

  /**
   * Xóa nhân viên (Chỉ OWNER)
   */
  async deleteStaff(actor: CurrentActor, userId: string) {
    if (!actor.isAuthenticated || actor.role !== "OWNER") {
      throw new ForbiddenError("Chỉ chủ cửa hàng mới có quyền xóa tài khoản nhân viên.");
    }

    const targetUser = await this.repo.findUserById(userId);
    if (!targetUser) {
      throw new NotFoundError("Không tìm thấy tài khoản nhân viên.");
    }

    if (targetUser.role === "OWNER") {
      throw new BusinessRuleError("Không thể xóa tài khoản Chủ cửa hàng.", "CANNOT_DELETE_OWNER");
    }

    return this.repo.deleteStaffUser(userId);
  }
}

export const settingsService = new SettingsService();
