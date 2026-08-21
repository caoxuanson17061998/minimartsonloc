"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { bannerService, BannerInput } from "./banner.service";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import type { Banner } from "@prisma/client";

export type BannerActionResult<T = Banner> = ActionResponse<T>;

export async function createBannerAction(input: BannerInput): Promise<ActionResponse<Banner>> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.createBanner(input, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    return handleActionError(err, "Thêm banner thất bại.");
  }
}

export async function updateBannerAction(id: string, input: BannerInput): Promise<ActionResponse<Banner>> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.updateBanner(id, input, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    return handleActionError(err, "Cập nhật banner thất bại.");
  }
}

export async function deleteBannerAction(id: string): Promise<ActionResponse<void>> {
  try {
    const actor = await getCurrentActor();
    await bannerService.deleteBanner(id, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true };
  } catch (err: unknown) {
    return handleActionError(err, "Xóa banner thất bại.");
  }
}

export async function toggleBannerActiveAction(id: string): Promise<ActionResponse<Banner>> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.toggleBannerActive(id, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    return handleActionError(err, "Đổi trạng thái banner thất bại.");
  }
}

