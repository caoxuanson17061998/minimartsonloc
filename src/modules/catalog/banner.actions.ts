"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { bannerService, BannerInput } from "./banner.service";

export interface BannerActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createBannerAction(input: BannerInput): Promise<BannerActionResult> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.createBanner(input, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Thêm banner thất bại.";
    return { success: false, error: message };
  }
}

export async function updateBannerAction(id: string, input: BannerInput): Promise<BannerActionResult> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.updateBanner(id, input, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Cập nhật banner thất bại.";
    return { success: false, error: message };
  }
}

export async function deleteBannerAction(id: string): Promise<BannerActionResult> {
  try {
    const actor = await getCurrentActor();
    await bannerService.deleteBanner(id, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Xóa banner thất bại.";
    return { success: false, error: message };
  }
}

export async function toggleBannerActiveAction(id: string): Promise<BannerActionResult> {
  try {
    const actor = await getCurrentActor();
    const banner = await bannerService.toggleBannerActive(id, actor);
    revalidatePath("/admin/banner");
    revalidatePath("/");
    return { success: true, data: banner };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Đổi trạng thái banner thất bại.";
    return { success: false, error: message };
  }
}
