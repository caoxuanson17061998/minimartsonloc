"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { categoryService } from "./category.service";
import type { CategoryInput } from "./schema";

export async function createCategoryAction(input: CategoryInput) {
  try {
    const actor = await getCurrentActor();
    const created = await categoryService.createCategory(actor, input);
    revalidatePath("/admin/danh-muc");
    revalidatePath("/admin");
    return { success: true, data: created };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Tạo danh mục thất bại.";
    return { success: false, error: message };
  }
}

export async function updateCategoryAction(id: string, input: CategoryInput) {
  try {
    const actor = await getCurrentActor();
    const updated = await categoryService.updateCategory(actor, id, input);
    revalidatePath("/admin/danh-muc");
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cập nhật danh mục thất bại.";
    return { success: false, error: message };
  }
}

export async function toggleCategoryVisibilityAction(id: string, isVisible: boolean) {
  try {
    const actor = await getCurrentActor();
    const updated = await categoryService.toggleVisibility(actor, id, isVisible);
    revalidatePath("/admin/danh-muc");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Thay đổi trạng thái thất bại.";
    return { success: false, error: message };
  }
}

export async function deleteCategoryAction(id: string) {
  try {
    const actor = await getCurrentActor();
    await categoryService.deleteCategory(actor, id);
    revalidatePath("/admin/danh-muc");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Xóa danh mục thất bại.";
    return { success: false, error: message };
  }
}
