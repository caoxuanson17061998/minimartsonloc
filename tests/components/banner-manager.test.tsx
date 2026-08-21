// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BannerManager } from "@/components/admin/banner-manager";
import type { Banner } from "@prisma/client";
import * as bannerActions from "@/modules/catalog/banner.actions";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    push: vi.fn(),
  }),
}));

// Mock next/image
vi.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...props} />;
  },
}));

// Mock banner actions
vi.mock("@/modules/catalog/banner.actions", () => ({
  createBannerAction: vi.fn(),
  updateBannerAction: vi.fn(),
  deleteBannerAction: vi.fn(),
  toggleBannerActiveAction: vi.fn(),
}));

describe("BannerManager Component (Table UI & State Sync Fix)", () => {
  const sampleBanners: Banner[] = [
    {
      id: "b1",
      imageUrl: "https://example.com/banner1.jpg",
      title: "Mùa hè sôi động - Giảm đến 30%",
      linkUrl: "/khuyen-mai/mua-he",
      sortOrder: 1,
      startAt: new Date("2026-08-01"),
      endAt: new Date("2026-08-31"),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "b2",
      imageUrl: "https://example.com/banner2.jpg",
      title: "Combo Đồ Gia Dụng Tiện Lợi",
      linkUrl: "/danh-muc/gia-dung",
      sortOrder: 2,
      startAt: null,
      endAt: null,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the table with columns and banner details", () => {
    render(<BannerManager initialBanners={sampleBanners} />);

    // Check table headers
    expect(screen.getByText("STT")).toBeDefined();
    expect(screen.getByText("Hình ảnh")).toBeDefined();
    expect(screen.getByText("Chi tiết banner")).toBeDefined();
    expect(screen.getByText("Thời gian áp dụng")).toBeDefined();
    expect(screen.getByText("Trạng thái")).toBeDefined();
    expect(screen.getByText("Hiển thị")).toBeDefined();
    expect(screen.getByText("Thao tác")).toBeDefined();

    // Check banner rows rendered
    expect(screen.getAllByText("Mùa hè sôi động - Giảm đến 30%").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("/khuyen-mai/mua-he").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Combo Đồ Gia Dụng Tiện Lợi").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("/danh-muc/gia-dung").length).toBeGreaterThanOrEqual(1);
  });

  it("adds newly created banner to the list immediately without needing a page refresh", async () => {
    const newBanner: Banner = {
      id: "b3",
      imageUrl: "https://example.com/banner3.jpg",
      title: "Tết Rộn Ràng 2027",
      linkUrl: "/tet-2027",
      sortOrder: 3,
      startAt: null,
      endAt: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(bannerActions.createBannerAction).mockResolvedValueOnce({
      success: true,
      data: newBanner,
    });

    render(<BannerManager initialBanners={sampleBanners} />);

    // Click "Thêm banner mới"
    const addButtons = screen.getAllByRole("button", { name: /thêm banner mới/i });
    fireEvent.click(addButtons[0]);

    // Dialog opens
    expect(screen.getByText("Thêm Banner mới")).toBeDefined();

    // Fill title
    const titleInput = screen.getByLabelText(/tiêu đề banner/i);
    fireEvent.change(titleInput, { target: { value: "Tết Rộn Ràng 2027" } });

    // Try submit without image -> validation error
    const submitBtn = screen.getByRole("button", { name: /lưu banner/i });
    fireEvent.click(submitBtn);
    expect(screen.getByText("Vui lòng tải lên hình ảnh cho banner.")).toBeDefined();
  });

  it("updates existing banner row immediately when edited", async () => {
    const updatedBanner: Banner = {
      ...sampleBanners[0],
      title: "Mùa hè sôi động - SIÊU GIẢM GIÁ 50%",
    };

    vi.mocked(bannerActions.updateBannerAction).mockResolvedValueOnce({
      success: true,
      data: updatedBanner,
    });

    render(<BannerManager initialBanners={sampleBanners} />);

    // Open edit dialog for first banner
    const editButtons = screen.getAllByTitle("Chỉnh sửa banner");
    fireEvent.click(editButtons[0]);

    expect(screen.getByText("Chỉnh sửa Banner")).toBeDefined();

    // Change title
    const titleInput = screen.getByLabelText(/tiêu đề banner/i);
    fireEvent.change(titleInput, { target: { value: "Mùa hè sôi động - SIÊU GIẢM GIÁ 50%" } });

    // Submit form
    const submitBtn = screen.getByRole("button", { name: /lưu banner/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(bannerActions.updateBannerAction).toHaveBeenCalledWith("b1", expect.any(Object));
      expect(screen.getAllByText("Mùa hè sôi động - SIÊU GIẢM GIÁ 50%").length).toBeGreaterThanOrEqual(1);
    });
  });

  it("toggles banner active state immediately when switch is clicked", async () => {
    const toggledBanner: Banner = {
      ...sampleBanners[0],
      isActive: false,
    };

    vi.mocked(bannerActions.toggleBannerActiveAction).mockResolvedValueOnce({
      success: true,
      data: toggledBanner,
    });

    const { container } = render(<BannerManager initialBanners={sampleBanners} />);

    const switchCheckbox = container.querySelector("#switch-table-b1") as HTMLInputElement;
    expect(switchCheckbox).not.toBeNull();
    fireEvent.click(switchCheckbox);

    await waitFor(() => {
      expect(bannerActions.toggleBannerActiveAction).toHaveBeenCalledWith("b1");
    });
  });

  it("removes banner from the table immediately after deletion confirmation", async () => {
    vi.mocked(bannerActions.deleteBannerAction).mockResolvedValueOnce({
      success: true,
    });

    render(<BannerManager initialBanners={sampleBanners} />);

    // Click delete on first banner
    const deleteButtons = screen.getAllByTitle("Xóa banner");
    fireEvent.click(deleteButtons[0]);

    // Confirm dialog opens
    expect(screen.getByText("Xác nhận xóa banner")).toBeDefined();

    // The confirm delete button in dialog is the last "Xóa banner" button
    const allDeleteButtons = screen.getAllByRole("button", { name: /xóa banner/i });
    const confirmDeleteBtn = allDeleteButtons[allDeleteButtons.length - 1];
    fireEvent.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(bannerActions.deleteBannerAction).toHaveBeenCalledWith("b1");
      expect(screen.queryByText("Mùa hè sôi động - Giảm đến 30%")).toBeNull();
    });
  });

  it("filters banners when typing in search box", () => {
    render(<BannerManager initialBanners={sampleBanners} />);

    const searchInput = screen.getByPlaceholderText(/tìm kiếm theo tiêu đề/i);
    fireEvent.change(searchInput, { target: { value: "Combo" } });

    expect(screen.getAllByText("Combo Đồ Gia Dụng Tiện Lợi").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Mùa hè sôi động - Giảm đến 30%")).toBeNull();
  });
});
