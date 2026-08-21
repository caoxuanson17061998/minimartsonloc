"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { settingsService } from "./service";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import type { StoreSettingsInput, CreateStaffInput } from "./schema";
import type { UserStatus, StoreSettings } from "@prisma/client";
import type { StaffUserItem } from "./types";

export async function updateStoreSettingsAction(
  input: StoreSettingsInput
): Promise<ActionResponse<StoreSettings>> {
  try {
    const actor = await getCurrentActor();
    const updated = await settingsService.updateSettings(actor, input);
    revalidatePath("/admin/cai-dat");
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return handleActionError(error, "Cập nhật cài đặt thất bại.");
  }
}

export async function createStaffUserAction(
  input: CreateStaffInput
): Promise<ActionResponse<StaffUserItem>> {
  try {
    const actor = await getCurrentActor();
    const created = await settingsService.createStaff(actor, input);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true, data: created };
  } catch (error: unknown) {
    return handleActionError(error, "Tạo tài khoản nhân viên thất bại.");
  }
}

export async function toggleStaffStatusAction(
  userId: string,
  nextStatus: UserStatus
): Promise<ActionResponse<{ id: string; email: string | null; name: string; role: string; status: UserStatus }>> {
  try {
    const actor = await getCurrentActor();
    const updated = await settingsService.toggleStaffStatus(actor, userId, nextStatus);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return handleActionError(error, "Cập nhật trạng thái thất bại.");
  }
}

export async function deleteStaffUserAction(
  userId: string
): Promise<ActionResponse<void>> {
  try {
    const actor = await getCurrentActor();
    await settingsService.deleteStaff(actor, userId);
    revalidatePath("/admin/cai-dat/nhan-vien");
    return { success: true };
  } catch (error: unknown) {
    return handleActionError(error, "Xóa nhân viên thất bại.");
  }
}

