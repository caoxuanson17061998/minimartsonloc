import { describe, it, expect, beforeEach, vi } from "vitest";
import { BannerService } from "@/modules/catalog/banner.service";
import type { BannerRepository } from "@/modules/catalog/banner.repository";
import type { CurrentActor } from "@/lib/actor";
import type { Banner } from "@prisma/client";

describe("BannerService — Banner Management (Task 32)", () => {
  let bannerService: BannerService;
  let mockRepo: Partial<BannerRepository>;

  const ownerActor: CurrentActor = {
    userId: "user-1",
    email: "owner@sonloc.vn",
    phone: "0912345678",
    name: "Chủ Cửa Hàng",
    role: "OWNER",
    status: "ACTIVE",
    isAuthenticated: true,
  };

  const sampleBanner: Banner = {
    id: "banner-1",
    imageUrl: "https://r2.sonloc.vn/banners/summer-sale.webp",
    title: "Mùa hè sôi động - Giảm đến 30%",
    linkUrl: "/khuyen-mai/mua-he",
    sortOrder: 0,
    startAt: new Date("2026-08-01"),
    endAt: new Date("2026-08-31"),
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mockRepo = {
      findActiveBanners: vi.fn().mockResolvedValue([sampleBanner]),
      findAllBanners: vi.fn().mockResolvedValue([sampleBanner]),
      findBannerById: vi.fn().mockResolvedValue(sampleBanner),
      createBanner: vi.fn().mockImplementation((data) =>
        Promise.resolve({
          id: "banner-new",
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
      ),
      updateBanner: vi.fn().mockImplementation((id, data) =>
        Promise.resolve({
          ...sampleBanner,
          ...data,
        })
      ),
      deleteBanner: vi.fn().mockResolvedValue(sampleBanner),
      toggleBannerActive: vi.fn().mockResolvedValue({
        ...sampleBanner,
        isActive: false,
      }),
    };

    bannerService = new BannerService(mockRepo as BannerRepository);
  });

  it("should get active banners for storefront", async () => {
    const banners = await bannerService.getActiveBanners();
    expect(banners.length).toBe(1);
    expect(banners[0].title).toBe("Mùa hè sôi động - Giảm đến 30%");
    expect(mockRepo.findActiveBanners).toHaveBeenCalled();
  });

  it("should allow OWNER to create a valid banner", async () => {
    const newBanner = await bannerService.createBanner(
      {
        imageUrl: "https://r2.sonloc.vn/banners/new-year.webp",
        title: "Tết Rộn Ràng",
        linkUrl: "/danh-muc/noi-chao",
        sortOrder: 1,
        startAt: "2026-08-01T00:00:00Z",
        endAt: "2026-08-31T23:59:59Z",
        isActive: true,
      },
      ownerActor
    );

    expect(newBanner.title).toBe("Tết Rộn Ràng");
    expect(mockRepo.createBanner).toHaveBeenCalled();
  });

  it("should reject banner with invalid dates where endAt is before startAt", async () => {
    await expect(
      bannerService.createBanner(
        {
          imageUrl: "https://r2.sonloc.vn/banners/invalid.webp",
          title: "Sai ngày",
          startAt: "2026-08-31T00:00:00Z",
          endAt: "2026-08-01T00:00:00Z",
          sortOrder: 0,
          isActive: true,
        },
        ownerActor
      )
    ).rejects.toThrow("Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.");
  });

  it("should allow toggle banner active state", async () => {
    const updated = await bannerService.toggleBannerActive("banner-1", ownerActor);
    expect(updated.isActive).toBe(false);
    expect(mockRepo.toggleBannerActive).toHaveBeenCalledWith("banner-1");
  });

  it("should allow deleting banner", async () => {
    const deleted = await bannerService.deleteBanner("banner-1", ownerActor);
    expect(deleted.id).toBe("banner-1");
    expect(mockRepo.deleteBanner).toHaveBeenCalledWith("banner-1");
  });
});
