import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Prisma } from "@prisma/client";
import type {
  PromotionWithTargets,
  PromotionFilterParams,
  PromotionStatsDTO,
} from "./types";
import type { CreatePromotionInput, UpdatePromotionInput } from "./schema";

export class PromotionRepository {
  /**
   * Lấy danh sách khuyến mãi kèm targets và lọc theo điều kiện
   */
  async findPromotions(
    filter: PromotionFilterParams = {},
    tx?: PrismaTransactionClient
  ): Promise<{
    items: PromotionWithTargets[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = tx ?? prisma;
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, filter.pageSize ?? 20);
    const skip = (page - 1) * pageSize;

    const where: Prisma.PromotionWhereInput = {};
    const now = new Date();

    if (filter.search) {
      const q = filter.search.trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { couponCode: { contains: q, mode: "insensitive" } },
      ];
    }

    if (filter.discountType && filter.discountType !== "ALL") {
      where.discountType = filter.discountType;
    }

    if (filter.scope && filter.scope !== "ALL") {
      where.scope = filter.scope;
    }

    if (filter.status && filter.status !== "ALL") {
      if (filter.status === "ACTIVE") {
        where.isActive = true;
        where.startAt = { lte: now };
        where.endAt = { gte: now };
      } else if (filter.status === "UPCOMING") {
        where.startAt = { gt: now };
      } else if (filter.status === "EXPIRED") {
        where.OR = [
          { endAt: { lt: now } },
          {
            AND: [
              { maxUses: { not: null } },
              { maxUses: { lte: db.promotion.fields?.usedCount ?? 0 } },
            ],
          },
        ];
      }
    }

    const [total, items] = await Promise.all([
      db.promotion.count({ where }),
      db.promotion.findMany({
        where,
        include: {
          targets: {
            include: {
              product: {
                include: {
                  category: true,
                },
              },
              category: true,
            },
          },
        },
        orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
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
   * Thống kê tổng quan khuyến mãi
   */
  async getPromotionStats(tx?: PrismaTransactionClient): Promise<PromotionStatsDTO> {
    const db = tx ?? prisma;
    const now = new Date();

    const [total, activeCount, upcomingCount, expiredCount] = await Promise.all([
      db.promotion.count(),
      db.promotion.count({
        where: {
          isActive: true,
          startAt: { lte: now },
          endAt: { gte: now },
        },
      }),
      db.promotion.count({
        where: {
          startAt: { gt: now },
        },
      }),
      db.promotion.count({
        where: {
          endAt: { lt: now },
        },
      }),
    ]);

    return {
      total,
      activeCount,
      upcomingCount,
      expiredCount,
    };
  }

  /**
   * Tìm khuyến mãi theo ID
   */
  async findById(
    id: string,
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets | null> {
    const db = tx ?? prisma;
    return db.promotion.findUnique({
      where: { id },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
    });
  }

  /**
   * Tìm khuyến mãi theo Coupon Code
   */
  async findByCouponCode(
    couponCode: string,
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets | null> {
    const db = tx ?? prisma;
    return db.promotion.findUnique({
      where: { couponCode: couponCode.toUpperCase().trim() },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
    });
  }

  /**
   * Tạo khuyến mãi mới và liên kết PromotionTarget trong transaction
   */
  async createPromotion(
    data: CreatePromotionInput,
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets> {
    const db = tx ?? prisma;

    const targetsCreate: Prisma.PromotionTargetCreateWithoutPromotionInput[] = [];

    if (data.scope === "PRODUCT" && data.targetProductIds?.length) {
      data.targetProductIds.forEach((prodId) => {
        targetsCreate.push({
          product: { connect: { id: prodId } },
        });
      });
    } else if (data.scope === "CATEGORY" && data.targetCategoryIds?.length) {
      data.targetCategoryIds.forEach((catId) => {
        targetsCreate.push({
          category: { connect: { id: catId } },
        });
      });
    }

    return db.promotion.create({
      data: {
        name: data.name.trim(),
        discountType: data.discountType,
        discountValue: data.discountValue,
        scope: data.scope,
        couponCode: data.couponCode ? data.couponCode.toUpperCase().trim() : null,
        minOrderValue: data.minOrderValue ?? null,
        maxUses: data.maxUses ?? null,
        startAt: data.startAt,
        endAt: data.endAt,
        isActive: data.isActive,
        targets: targetsCreate.length > 0 ? { create: targetsCreate } : undefined,
      },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
    });
  }

  /**
   * Cập nhật khuyến mãi và sync lại targets
   */
  async updatePromotion(
    id: string,
    data: UpdatePromotionInput,
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets> {
    const db = tx ?? prisma;

    // Xóa targets cũ trước khi tạo targets mới
    await db.promotionTarget.deleteMany({
      where: { promotionId: id },
    });

    const targetsCreate: Prisma.PromotionTargetCreateWithoutPromotionInput[] = [];
    if (data.scope === "PRODUCT" && data.targetProductIds?.length) {
      data.targetProductIds.forEach((prodId) => {
        targetsCreate.push({
          product: { connect: { id: prodId } },
        });
      });
    } else if (data.scope === "CATEGORY" && data.targetCategoryIds?.length) {
      data.targetCategoryIds.forEach((catId) => {
        targetsCreate.push({
          category: { connect: { id: catId } },
        });
      });
    }

    return db.promotion.update({
      where: { id },
      data: {
        name: data.name.trim(),
        discountType: data.discountType,
        discountValue: data.discountValue,
        scope: data.scope,
        couponCode: data.couponCode ? data.couponCode.toUpperCase().trim() : null,
        minOrderValue: data.minOrderValue ?? null,
        maxUses: data.maxUses ?? null,
        startAt: data.startAt,
        endAt: data.endAt,
        isActive: data.isActive,
        targets: targetsCreate.length > 0 ? { create: targetsCreate } : undefined,
      },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
    });
  }

  /**
   * Xóa khuyến mãi
   */
  async deletePromotion(id: string, tx?: PrismaTransactionClient): Promise<{ id: string }> {
    const db = tx ?? prisma;
    return db.promotion.delete({
      where: { id },
      select: { id: true },
    });
  }

  /**
   * Toggle nhanh trạng thái kích hoạt (isActive)
   */
  async toggleActive(
    id: string,
    isActive: boolean,
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets> {
    const db = tx ?? prisma;
    return db.promotion.update({
      where: { id },
      data: { isActive },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
    });
  }

  /**
   * Lấy tất cả các khuyến mãi tự động đang hoạt động để tính giá (Pricing Engine)
   */
  async findActivePromotionsForPricing(
    now: Date = new Date(),
    tx?: PrismaTransactionClient
  ): Promise<PromotionWithTargets[]> {
    const db = tx ?? prisma;
    return db.promotion.findMany({
      where: {
        isActive: true,
        startAt: { lte: now },
        endAt: { gte: now },
      },
      include: {
        targets: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
            category: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const promotionRepository = new PromotionRepository();
