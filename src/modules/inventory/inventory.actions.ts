"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { inventoryService } from "./inventory.service";
import type { UpdateStockSchemaInput } from "./schema";

export async function updateStockAction(input: UpdateStockSchemaInput) {
  try {
    const actor = await getCurrentActor();
    const result = await inventoryService.updateStock(actor, input);

    revalidatePath("/admin/ton-kho");
    revalidatePath("/admin/san-pham");
    revalidatePath("/admin");

    return {
      success: true,
      data: result,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể cập nhật tồn kho.";
    return {
      success: false,
      error: message,
    };
  }
}

export async function getInventoryLogsAction(variantId: string) {
  try {
    const actor = await getCurrentActor();
    const logs = await inventoryService.getVariantLogs(actor, variantId);

    return {
      success: true,
      data: logs,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể tải lịch sử tồn kho.";
    return {
      success: false,
      error: message,
    };
  }
}
