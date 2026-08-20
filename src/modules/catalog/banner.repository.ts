import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Banner } from "@prisma/client";

export interface CreateBannerRepoInput {
  imageUrl: string;
  title?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  startAt?: Date | null;
  endAt?: Date | null;
  isActive?: boolean;
}

export interface UpdateBannerRepoInput {
  imageUrl?: string;
  title?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  startAt?: Date | null;
  endAt?: Date | null;
  isActive?: boolean;
}

export class BannerRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Lấy danh sách banner đang hoạt động và trong thời hạn áp dụng (Storefront)
   */
  async findActiveBanners(now: Date = new Date(), tx?: PrismaTransactionClient): Promise<Banner[]> {
    const db = this.getDb(tx);
    return db.banner.findMany({
      where: {
        isActive: true,
        AND: [
          {
            OR: [{ startAt: null }, { startAt: { lte: now } }],
          },
          {
            OR: [{ endAt: null }, { endAt: { gte: now } }],
          },
        ],
      },
      orderBy: { sortOrder: "asc" },
    });
  }

  /**
   * Lấy tất cả banner (Admin)
   */
  async findAllBanners(tx?: PrismaTransactionClient): Promise<Banner[]> {
    const db = this.getDb(tx);
    return db.banner.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  /**
   * Lấy banner theo ID
   */
  async findBannerById(id: string, tx?: PrismaTransactionClient): Promise<Banner | null> {
    const db = this.getDb(tx);
    return db.banner.findUnique({
      where: { id },
    });
  }

  /**
   * Tạo banner mới
   */
  async createBanner(data: CreateBannerRepoInput, tx?: PrismaTransactionClient): Promise<Banner> {
    const db = this.getDb(tx);
    return db.banner.create({
      data: {
        imageUrl: data.imageUrl,
        title: data.title ?? null,
        linkUrl: data.linkUrl ?? null,
        sortOrder: data.sortOrder ?? 0,
        startAt: data.startAt ?? null,
        endAt: data.endAt ?? null,
        isActive: data.isActive ?? true,
      },
    });
  }

  /**
   * Cập nhật banner
   */
  async updateBanner(
    id: string,
    data: UpdateBannerRepoInput,
    tx?: PrismaTransactionClient
  ): Promise<Banner> {
    const db = this.getDb(tx);
    return db.banner.update({
      where: { id },
      data: {
        imageUrl: data.imageUrl,
        title: data.title !== undefined ? data.title : undefined,
        linkUrl: data.linkUrl !== undefined ? data.linkUrl : undefined,
        sortOrder: data.sortOrder !== undefined ? data.sortOrder : undefined,
        startAt: data.startAt !== undefined ? data.startAt : undefined,
        endAt: data.endAt !== undefined ? data.endAt : undefined,
        isActive: data.isActive !== undefined ? data.isActive : undefined,
      },
    });
  }

  /**
   * Xóa banner
   */
  async deleteBanner(id: string, tx?: PrismaTransactionClient): Promise<Banner> {
    const db = this.getDb(tx);
    return db.banner.delete({
      where: { id },
    });
  }

  /**
   * Toggle trạng thái kích hoạt banner
   */
  async toggleBannerActive(id: string, tx?: PrismaTransactionClient): Promise<Banner> {
    const db = this.getDb(tx);
    const existing = await db.banner.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Không tìm thấy banner.");
    }
    return db.banner.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });
  }
}

export const bannerRepository = new BannerRepository();
