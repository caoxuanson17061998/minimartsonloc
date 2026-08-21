"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { productService } from "./product.service";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import type { ProductInput, ProductListFilter } from "./schema";
import type { ProductWithRelations } from "./product.repository";
import type { Product } from "@prisma/client";

export async function getProductsAction(filter: ProductListFilter) {
  try {
    const actor = await getCurrentActor();
    const result = await productService.getProducts(actor, filter);
    return { success: true, data: result };
  } catch (error: unknown) {
    return handleActionError(error, "Không thể lấy danh sách sản phẩm.");
  }
}

export async function createProductAction(
  input: ProductInput
): Promise<ActionResponse<ProductWithRelations>> {
  try {
    const actor = await getCurrentActor();
    const created = await productService.createProduct(actor, input);
    revalidatePath("/admin/san-pham");
    revalidatePath("/admin");
    return { success: true, data: created };
  } catch (error: unknown) {
    return handleActionError(error, "Tạo sản phẩm thất bại.");
  }
}

export async function updateProductAction(
  id: string,
  input: ProductInput
): Promise<ActionResponse<ProductWithRelations>> {
  try {
    const actor = await getCurrentActor();
    const updated = await productService.updateProduct(actor, id, input);
    revalidatePath("/admin/san-pham");
    revalidatePath(`/admin/san-pham/${id}`);
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return handleActionError(error, "Cập nhật sản phẩm thất bại.");
  }
}

export async function toggleProductVisibilityAction(
  id: string,
  isVisible: boolean
): Promise<ActionResponse<Product>> {
  try {
    const actor = await getCurrentActor();
    const updated = await productService.toggleVisibility(actor, id, isVisible);
    revalidatePath("/admin/san-pham");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return handleActionError(error, "Thay đổi trạng thái thất bại.");
  }
}

export async function deleteProductAction(
  id: string
): Promise<ActionResponse<void>> {
  try {
    const actor = await getCurrentActor();
    await productService.deleteProduct(actor, id);
    revalidatePath("/admin/san-pham");
    return { success: true };
  } catch (error: unknown) {
    return handleActionError(error, "Xóa sản phẩm thất bại.");
  }
}

