"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { settingsService } from "./service";
import type { StoreSettingsInput, CreateStaffInput } from "./schema";
import type { UserStatus } from "@prisma/client";

export async function updateStoreSettingsAction(input: StoreSettingsInput) {
  try {
    const actor = await getCurrentActor();
    const updated = await settingsService.updateSettings(actor, input);
    revalidatePath("/admin/cai-dat");
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cập nhật cài đặt thất bại.";
    return { success: false, error: message };
  }
}

export async function createStaffUserAction(input: CreateStaffInput) {
  try {
    const actor = await getCurrentActor();
    const created = await settingsService.createStaff(actor, input);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true, data: created };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Tạo tài khoản nhân viên thất bại.";
    return { success: false, error: message };
  }
}

export async function toggleStaffStatusAction(userId: string, nextStatus: UserStatus) {
  try {
    const actor = await getCurrentActor();
    const updated = await settingsService.toggleStaffStatus(actor, userId, nextStatus);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cập nhật trạng thái thất bại.";
    return { success: false, error: message };
  }
}

export async function deleteStaffUserAction(userId: string) {
  try {
    const actor = await getCurrentActor();
    await settingsService.deleteStaff(actor, userId);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Xóa nhân viên thất bại.";
    return { success: false, error: message };
  }
}
