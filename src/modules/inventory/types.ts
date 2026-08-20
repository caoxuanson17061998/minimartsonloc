import type { InventoryLog, InventoryChangeReason } from "@prisma/client";

export type { InventoryLog, InventoryChangeReason };

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface InventoryItemDTO {
  variantId: string;
  productId: string;
  productName: string;
  categoryName: string;
  imageUrl: string | null;
  optionValue: string | null;
  variantLabel: string;
  price: number;
  salePrice: number | null;
  stockQty: number;
  stockStatus: StockStatus;
  isDefault: boolean;
  isVisible: boolean;
  updatedAt: Date;
}

export interface InventoryStatsDTO {
  totalVariants: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface InventoryFilterParams {
  search?: string;
  status?: "ALL" | StockStatus;
  sortBy?: "stock_asc" | "stock_desc" | "name_asc";
  page?: number;
  pageSize?: number;
}

export interface UpdateStockInput {
  variantId: string;
  newQty: number;
  reason?: InventoryChangeReason;
  orderId?: string;
  actorUserId?: string;
}

export interface InventoryLogDTO {
  id: string;
  variantId: string;
  beforeQty: number;
  changeQty: number;
  afterQty: number;
  reason: InventoryChangeReason;
  orderId?: string | null;
  actorUserName?: string | null;
  actorUserEmail?: string | null;
  createdAt: Date;
}
