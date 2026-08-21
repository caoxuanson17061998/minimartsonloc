"use server";

import { revalidatePath } from "next/cache";
import { getCurrentActor } from "@/lib/actor";
import { inventoryService } from "./inventory.service";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import type { UpdateStockSchemaInput } from "./schema";
import type { InventoryLogDTO, StockStatus } from "./types";

export async function updateStockAction(
  input: UpdateStockSchemaInput
): Promise<ActionResponse<{ variantId: string; beforeQty: number; afterQty: number; changeQty: number; stockStatus: StockStatus }>> {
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
    return handleActionError(error, "Không thể cập nhật tồn kho.");
  }
}

export async function getInventoryLogsAction(
  variantId: string
): Promise<ActionResponse<InventoryLogDTO[]>> {
  try {
    const actor = await getCurrentActor();
    const logs = await inventoryService.getVariantLogs(actor, variantId);

    return {
      success: true,
      data: logs,
    };
  } catch (error: unknown) {
    return handleActionError(error, "Không thể tải lịch sử tồn kho.");
  }
}

