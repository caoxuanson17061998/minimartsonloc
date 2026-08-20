import { z } from "zod";
import { bannerRepository, BannerRepository } from "./banner.repository";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";
import type { Banner } from "@prisma/client";

export const bannerSchema = z.object({
  imageUrl: z.string().min(1, "Vui lòng tải lên hình ảnh cho banner."),
  title: z.string().max(200, "Tiêu đề không được vượt quá 200 ký tự.").nullable().optional(),
  linkUrl: z.string().max(500, "Đường dẫn không được vượt quá 500 ký tự.").nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  startAt: z.string().nullable().optional(),
  endAt: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
}).refine(
  (data) => {
    if (data.startAt && data.endAt) {
      return new Date(data.startAt) <= new Date(data.endAt);
    }
    return true;
  },
  {
    message: "Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.",
    path: ["endAt"],
  }
);

export type BannerInput = z.infer<typeof bannerSchema>;

export class BannerService {
  constructor(private readonly repo: BannerRepository = bannerRepository) {}

  /**
   * Lấy danh sách banner đang chạy cho Storefront (RSC)
   */
  async getActiveBanners(now: Date = new Date()): Promise<Banner[]> {
    return this.repo.findActiveBanners(now);
  }

  /**
   * Lấy tất cả banner cho Admin
   */
  async getAllBanners(actor: CurrentActor): Promise<Banner[]> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền truy cập danh sách banner.");
    }
    return this.repo.findAllBanners();
  }

  /**
   * Lấy chi tiết một banner
   */
  async getBannerById(id: string, actor: CurrentActor): Promise<Banner> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xem thông tin banner.");
    }
    const banner = await this.repo.findBannerById(id);
    if (!banner) {
      throw new NotFoundError("Không tìm thấy banner yêu cầu.");
    }
    return banner;
  }

  /**
   * Tạo banner mới (OWNER / STAFF)
   */
  async createBanner(input: BannerInput, actor: CurrentActor): Promise<Banner> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền thêm mới banner.");
    }

    const validated = bannerSchema.safeParse(input);
    if (!validated.success) {
      throw new ValidationError(validated.error.errors[0]?.message || "Dữ liệu banner không hợp lệ.");
    }

    const data = validated.data;
    return this.repo.createBanner({
      imageUrl: data.imageUrl,
      title: data.title ?? null,
      linkUrl: data.linkUrl ?? null,
      sortOrder: data.sortOrder,
      startAt: data.startAt ? new Date(data.startAt) : null,
      endAt: data.endAt ? new Date(data.endAt) : null,
      isActive: data.isActive,
    });
  }

  /**
   * Cập nhật banner
   */
  async updateBanner(id: string, input: BannerInput, actor: CurrentActor): Promise<Banner> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền chỉnh sửa banner.");
    }

    const existing = await this.repo.findBannerById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy banner để cập nhật.");
    }

    const validated = bannerSchema.safeParse(input);
    if (!validated.success) {
      throw new ValidationError(validated.error.errors[0]?.message || "Dữ liệu banner không hợp lệ.");
    }

    const data = validated.data;
    return this.repo.updateBanner(id, {
      imageUrl: data.imageUrl,
      title: data.title ?? null,
      linkUrl: data.linkUrl ?? null,
      sortOrder: data.sortOrder,
      startAt: data.startAt ? new Date(data.startAt) : null,
      endAt: data.endAt ? new Date(data.endAt) : null,
      isActive: data.isActive,
    });
  }

  /**
   * Xóa banner
   */
  async deleteBanner(id: string, actor: CurrentActor): Promise<Banner> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xóa banner.");
    }

    const existing = await this.repo.findBannerById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy banner để xóa.");
    }

    return this.repo.deleteBanner(id);
  }

  /**
   * Bật/Tắt trạng thái hoạt động của banner
   */
  async toggleBannerActive(id: string, actor: CurrentActor): Promise<Banner> {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền thay đổi trạng thái banner.");
    }

    const existing = await this.repo.findBannerById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy banner.");
    }

    return this.repo.toggleBannerActive(id);
  }
}

export const bannerService = new BannerService();
