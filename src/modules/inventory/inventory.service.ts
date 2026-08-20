import { inventoryRepository, InventoryRepository } from "./inventory.repository";
import { settingsRepository, SettingsRepository } from "@/modules/settings/repository";
import { updateStockSchema, type UpdateStockSchemaInput } from "./schema";
import { removeVietnameseTones } from "@/shared/vietnamese";
import { runInTransaction } from "@/lib/transaction";
import { hasPermission, CAPABILITIES } from "@/shared/permissions";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";
import type {
  InventoryFilterParams,
  InventoryItemDTO,
  InventoryStatsDTO,
  InventoryLogDTO,
  StockStatus,
} from "./types";

export class InventoryService {
  constructor(
    private readonly repo: InventoryRepository = inventoryRepository,
    private readonly settingsRepo: SettingsRepository = settingsRepository
  ) {}

  /**
   * Lấy danh sách tồn kho theo bộ lọc
   */
  async getInventoryList(
    actor: CurrentActor,
    filter: InventoryFilterParams = {}
  ): Promise<{
    items: InventoryItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    lowStockThreshold: number;
  }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền quản lý tồn kho.");
    }

    const settings = await this.settingsRepo.getStoreSettings();
    const lowStockThreshold = settings.lowStockThreshold ?? 5;

    const searchNormalized = filter.search
      ? removeVietnameseTones(filter.search).toLowerCase().trim()
      : undefined;

    const result = await this.repo.findInventoryItems(
      {
        ...filter,
        search: searchNormalized,
      },
      lowStockThreshold
    );

    const items: InventoryItemDTO[] = result.items.map((v) => {
      let stockStatus: StockStatus = "IN_STOCK";
      if (v.stockQty === 0) {
        stockStatus = "OUT_OF_STOCK";
      } else if (v.stockQty <= lowStockThreshold) {
        stockStatus = "LOW_STOCK";
      }

      const firstImage = v.product.images[0]?.url || null;

      return {
        variantId: v.id,
        productId: v.productId,
        productName: v.product.name,
        categoryName: v.product.category.name,
        imageUrl: firstImage,
        optionValue: v.optionValue,
        variantLabel: v.isDefault || !v.optionValue ? "Mặc định" : v.optionValue,
        price: v.price,
        salePrice: v.salePrice,
        stockQty: v.stockQty,
        stockStatus,
        isDefault: v.isDefault,
        isVisible: v.product.isVisible,
        updatedAt: v.updatedAt,
      };
    });

    return {
      items,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      lowStockThreshold,
    };
  }

  /**
   * Lấy số liệu thống kê tổng hợp kho
   */
  async getInventorySummary(actor: CurrentActor): Promise<InventoryStatsDTO & { lowStockThreshold: number }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem thống kê tồn kho.");
    }

    const settings = await this.settingsRepo.getStoreSettings();
    const lowStockThreshold = settings.lowStockThreshold ?? 5;

    const stats = await this.repo.getInventoryStats(lowStockThreshold);

    return {
      ...stats,
      lowStockThreshold,
    };
  }

  /**
   * Cập nhật số lượng tồn kho (inline edit) trong transaction nguyên tử
   */
  async updateStock(
    actor: CurrentActor,
    input: UpdateStockSchemaInput & { orderId?: string }
  ): Promise<{
    variantId: string;
    beforeQty: number;
    afterQty: number;
    changeQty: number;
    stockStatus: StockStatus;
  }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền điều chỉnh tồn kho.");
    }

    const validated = updateStockSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu tồn kho không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const settings = await this.settingsRepo.getStoreSettings();
    const lowStockThreshold = settings.lowStockThreshold ?? 5;

    return runInTransaction(async (tx) => {
      const variant = await this.repo.findVariantById(validated.data.variantId, tx);
      if (!variant) {
        throw new NotFoundError("Không tìm thấy biến thể sản phẩm.");
      }

      const beforeQty = variant.stockQty;
      const afterQty = validated.data.newQty;
      const changeQty = afterQty - beforeQty;

      // Cập nhật tồn kho biến thể
      await this.repo.updateVariantStock(tx, variant.id, afterQty);

      // Đồng bộ Product.totalStock và Product.minPrice
      await this.repo.updateProductTotalStockAndMinPrice(tx, variant.productId);

      // Ghi nhật ký InventoryLog nếu có thay đổi
      if (changeQty !== 0) {
        await this.repo.createInventoryLog(tx, {
          variantId: variant.id,
          beforeQty,
          changeQty,
          afterQty,
          reason: validated.data.reason,
          orderId: input.orderId,
          actorUserId: actor.userId,
        });
      }

      let stockStatus: StockStatus = "IN_STOCK";
      if (afterQty === 0) {
        stockStatus = "OUT_OF_STOCK";
      } else if (afterQty <= lowStockThreshold) {
        stockStatus = "LOW_STOCK";
      }

      return {
        variantId: variant.id,
        beforeQty,
        afterQty,
        changeQty,
        stockStatus,
      };
    });
  }

  /**
   * Lấy lịch sử biến động kho của 1 biến thể
   */
  async getVariantLogs(
    actor: CurrentActor,
    variantId: string,
    limit: number = 20
  ): Promise<InventoryLogDTO[]> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem nhật ký tồn kho.");
    }

    const logs = await this.repo.findInventoryLogs(variantId, limit);

    return logs.map((log) => ({
      id: log.id,
      variantId: log.variantId,
      beforeQty: log.beforeQty,
      changeQty: log.changeQty,
      afterQty: log.afterQty,
      reason: log.reason,
      orderId: log.orderId,
      actorUserName: log.actorUser?.name ?? "Hệ thống",
      actorUserEmail: log.actorUser?.email ?? null,
      createdAt: log.createdAt,
    }));
  }
}

export const inventoryService = new InventoryService();
