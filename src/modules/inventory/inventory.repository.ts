import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Prisma, ProductVariant, Product, Category, ProductImage, InventoryLog } from "@prisma/client";
import type { InventoryFilterParams, InventoryStatsDTO } from "./types";

export type VariantWithProduct = ProductVariant & {
  product: Product & {
    category: Category;
    images: ProductImage[];
  };
};

export class InventoryRepository {
  /**
   * Lấy danh sách tồn kho theo từng biến thể kèm sản phẩm & danh mục
   */
  async findInventoryItems(
    filter: InventoryFilterParams,
    lowStockThreshold: number = 5,
    tx?: PrismaTransactionClient
  ): Promise<{
    items: VariantWithProduct[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = tx ?? prisma;
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, filter.pageSize ?? 20);
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProductVariantWhereInput = {};

    if (filter.search) {
      where.OR = [
        {
          product: {
            nameNormalized: {
              contains: filter.search,
              mode: "insensitive",
            },
          },
        },
        {
          optionValue: {
            contains: filter.search,
            mode: "insensitive",
          },
        },
      ];
    }

    if (filter.status && filter.status !== "ALL") {
      if (filter.status === "OUT_OF_STOCK") {
        where.stockQty = 0;
      } else if (filter.status === "LOW_STOCK") {
        where.stockQty = {
          gt: 0,
          lte: lowStockThreshold,
        };
      } else if (filter.status === "IN_STOCK") {
        where.stockQty = {
          gt: lowStockThreshold,
        };
      }
    }

    let orderBy: Prisma.ProductVariantOrderByWithRelationInput = { stockQty: "asc" };
    if (filter.sortBy === "stock_desc") {
      orderBy = { stockQty: "desc" };
    } else if (filter.sortBy === "name_asc") {
      orderBy = { product: { name: "asc" } };
    }

    const [total, items] = await Promise.all([
      db.productVariant.count({ where }),
      db.productVariant.findMany({
        where,
        include: {
          product: {
            include: {
              category: true,
              images: {
                orderBy: { sortOrder: "asc" },
              },
            },
          },
        },
        orderBy,
        skip,
        take: pageSize,
      }),
    ]);

    const totalPages = Math.ceil(total / pageSize) || 1;

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Thống kê tổng hợp tình trạng kho
   */
  async getInventoryStats(
    lowStockThreshold: number = 5,
    tx?: PrismaTransactionClient
  ): Promise<InventoryStatsDTO> {
    const db = tx ?? prisma;

    const [totalVariants, outOfStockCount, lowStockCount, inStockCount] = await Promise.all([
      db.productVariant.count(),
      db.productVariant.count({
        where: { stockQty: 0 },
      }),
      db.productVariant.count({
        where: {
          stockQty: {
            gt: 0,
            lte: lowStockThreshold,
          },
        },
      }),
      db.productVariant.count({
        where: {
          stockQty: {
            gt: lowStockThreshold,
          },
        },
      }),
    ]);

    return {
      totalVariants,
      outOfStockCount,
      lowStockCount,
      inStockCount,
    };
  }

  /**
   * Tìm biến thể theo ID
   */
  async findVariantById(
    variantId: string,
    tx?: PrismaTransactionClient
  ): Promise<VariantWithProduct | null> {
    const db = tx ?? prisma;
    return db.productVariant.findUnique({
      where: { id: variantId },
      include: {
        product: {
          include: {
            category: true,
            images: {
              orderBy: { sortOrder: "asc" },
            },
          },
        },
      },
    });
  }

  /**
   * Cập nhật số lượng tồn kho của biến thể
   */
  async updateVariantStock(
    tx: PrismaTransactionClient,
    variantId: string,
    newStockQty: number
  ): Promise<ProductVariant> {
    return tx.productVariant.update({
      where: { id: variantId },
      data: { stockQty: newStockQty },
    });
  }

  /**
   * Tính lại và cập nhật totalStock & minPrice của Product (P6.4 architecture.md)
   */
  async updateProductTotalStockAndMinPrice(
    tx: PrismaTransactionClient,
    productId: string
  ): Promise<Product> {
    const variants = await tx.productVariant.findMany({
      where: { productId },
    });

    const totalStock = variants.reduce((sum, v) => sum + v.stockQty, 0);
    const minPrice = variants.length > 0
      ? Math.min(...variants.map((v) => (v.salePrice && v.salePrice > 0 ? v.salePrice : v.price)))
      : 0;

    return tx.product.update({
      where: { id: productId },
      data: {
        totalStock,
        minPrice,
      },
    });
  }

  /**
   * Ghi log biến động kho
   */
  async createInventoryLog(
    tx: PrismaTransactionClient,
    data: {
      variantId: string;
      beforeQty: number;
      changeQty: number;
      afterQty: number;
      reason: Prisma.InventoryLogCreateInput["reason"];
      orderId?: string | null;
      actorUserId?: string | null;
    }
  ): Promise<InventoryLog> {
    return tx.inventoryLog.create({
      data: {
        variantId: data.variantId,
        beforeQty: data.beforeQty,
        changeQty: data.changeQty,
        afterQty: data.afterQty,
        reason: data.reason,
        orderId: data.orderId ?? null,
        actorUserId: data.actorUserId ?? null,
      },
    });
  }

  /**
   * Lấy lịch sử biến động kho của 1 biến thể
   */
  async findInventoryLogs(
    variantId: string,
    limit: number = 20,
    tx?: PrismaTransactionClient
  ) {
    const db = tx ?? prisma;
    return db.inventoryLog.findMany({
      where: { variantId },
      include: {
        actorUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}

export const inventoryRepository = new InventoryRepository();
