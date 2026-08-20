import { z } from "zod";

export const updateStockSchema = z.object({
  variantId: z.string().min(1, "variantId không được để trống"),
  newQty: z.number().int("Số lượng tồn kho phải là số nguyên").min(0, "Số lượng tồn kho không được âm"),
  reason: z.enum(["MANUAL", "ORDER_CONFIRMED", "ORDER_CANCELLED"]).default("MANUAL"),
});

export const inventoryFilterSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["ALL", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"]).default("ALL"),
  sortBy: z.enum(["stock_asc", "stock_desc", "name_asc"]).default("stock_asc"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

export type UpdateStockSchemaInput = z.infer<typeof updateStockSchema>;
export type InventoryFilterSchemaInput = z.infer<typeof inventoryFilterSchema>;
