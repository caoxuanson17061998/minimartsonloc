"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { productService } from "./product.service";
import type { ProductInput, ProductListFilter } from "./schema";

export async function getProductsAction(filter: ProductListFilter) {
  try {
    const actor = await getCurrentActor();
    const result = await productService.getProducts(actor, filter);
    return { success: true, data: result };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể lấy danh sách sản phẩm.";
    return { success: false, error: message };
  }
}

export async function createProductAction(input: ProductInput) {
  try {
    const actor = await getCurrentActor();
    const created = await productService.createProduct(actor, input);
    revalidatePath("/admin/san-pham");
    revalidatePath("/admin");
    return { success: true, data: created };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Tạo sản phẩm thất bại.";
    return { success: false, error: message };
  }
}

export async function updateProductAction(id: string, input: ProductInput) {
  try {
    const actor = await getCurrentActor();
    const updated = await productService.updateProduct(actor, id, input);
    revalidatePath("/admin/san-pham");
    revalidatePath(`/admin/san-pham/${id}`);
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cập nhật sản phẩm thất bại.";
    return { success: false, error: message };
  }
}

export async function toggleProductVisibilityAction(id: string, isVisible: boolean) {
  try {
    const actor = await getCurrentActor();
    const updated = await productService.toggleVisibility(actor, id, isVisible);
    revalidatePath("/admin/san-pham");
    return { success: true, data: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Thay đổi trạng thái thất bại.";
    return { success: false, error: message };
  }
}

export async function deleteProductAction(id: string) {
  try {
    const actor = await getCurrentActor();
    await productService.deleteProduct(actor, id);
    revalidatePath("/admin/san-pham");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Xóa sản phẩm thất bại.";
    return { success: false, error: message };
  }
}
