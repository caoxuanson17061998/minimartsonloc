"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Banner } from "@prisma/client";
import {
  createBannerAction,
  updateBannerAction,
  deleteBannerAction,
  toggleBannerActiveAction,
} from "@/modules/catalog/banner.actions";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  ExternalLink,
  Calendar,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BannerManagerProps {
  banners: Banner[];
}

export function BannerManager({ banners: initialBanners }: BannerManagerProps) {
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>(initialBanners);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [deleteConfirmBanner, setDeleteConfirmBanner] = useState<Banner | null>(null);

  // Form state
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreateDialog = () => {
    setEditingBanner(null);
    setImageUrl("");
    setTitle("");
    setLinkUrl("");
    setSortOrder(banners.length);
    setStartAt("");
    setEndAt("");
    setIsActive(true);
    setErrorMessage(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (banner: Banner) => {
    setEditingBanner(banner);
    setImageUrl(banner.imageUrl);
    setTitle(banner.title || "");
    setLinkUrl(banner.linkUrl || "");
    setSortOrder(banner.sortOrder);
    setStartAt(banner.startAt ? new Date(banner.startAt).toISOString().slice(0, 16) : "");
    setEndAt(banner.endAt ? new Date(banner.endAt).toISOString().slice(0, 16) : "");
    setIsActive(banner.isActive);
    setErrorMessage(null);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      setErrorMessage("Vui lòng tải lên hình ảnh cho banner.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const payload = {
      imageUrl,
      title: title.trim() || null,
      linkUrl: linkUrl.trim() || null,
      sortOrder: Number(sortOrder) || 0,
      startAt: startAt ? new Date(startAt).toISOString() : null,
      endAt: endAt ? new Date(endAt).toISOString() : null,
      isActive,
    };

    try {
      if (editingBanner) {
        const res = await updateBannerAction(editingBanner.id, payload);
        if (!res.success) {
          setErrorMessage(res.error || "Cập nhật banner thất bại.");
          setIsSubmitting(false);
          return;
        }
      } else {
        const res = await createBannerAction(payload);
        if (!res.success) {
          setErrorMessage(res.error || "Tạo banner thất bại.");
          setIsSubmitting(false);
          return;
        }
      }

      setIsDialogOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Đã xảy ra lỗi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    const res = await toggleBannerActiveAction(banner.id);
    if (res.success) {
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: !b.isActive } : b))
      );
      router.refresh();
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmBanner) return;
    setIsSubmitting(true);
    try {
      const res = await deleteBannerAction(deleteConfirmBanner.id);
      if (res.success) {
        setBanners((prev) => prev.filter((b) => b.id !== deleteConfirmBanner.id));
        setDeleteConfirmBanner(null);
        router.refresh();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Status helper
  const getBannerStatus = (banner: Banner) => {
    if (!banner.isActive) {
      return { label: "Đã tắt", variant: "default" as const, color: "text-muted-foreground bg-muted" };
    }
    const now = new Date();
    if (banner.startAt && new Date(banner.startAt) > now) {
      return { label: "Sắp chạy", variant: "warning" as const, color: "text-warning bg-warning-surface" };
    }
    if (banner.endAt && new Date(banner.endAt) < now) {
      return { label: "Hết hạn", variant: "danger" as const, color: "text-destructive bg-destructive-surface" };
    }
    return { label: "Đang chạy", variant: "success" as const, color: "text-success bg-success-surface" };
  };

  return (
    <div className="space-y-6">
      {/* Top Action */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-foreground">Danh sách Banner trang chủ</h2>
          <p className="text-xs text-muted-foreground">
            Banner hiển thị theo thứ tự sắp xếp và thời gian đã lên lịch.
          </p>
        </div>
        <Button onClick={openCreateDialog} className="bg-primary text-white hover:bg-primary-hover">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Thêm banner mới</span>
        </Button>
      </div>

      {/* Banner List */}
      {banners.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div className="text-sm font-semibold text-foreground">Chưa có banner nào</div>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Thêm banner để làm nổi bật các chương trình khuyến mãi và nhóm hàng trên trang chủ.
            </p>
            <Button onClick={openCreateDialog} size="sm" className="bg-primary text-white">
              <Plus className="w-4 h-4 mr-1.5" />
              Thêm banner đầu tiên
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((banner) => {
            const status = getBannerStatus(banner);
            return (
              <Card key={banner.id} className="overflow-hidden border border-border flex flex-col justify-between">
                {/* Banner Thumbnail (Aspect 16:9) */}
                <div className="relative aspect-[16/9] w-full bg-muted border-b border-border overflow-hidden group">
                  <Image
                    src={banner.imageUrl}
                    alt={banner.title || "Banner trang chủ"}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-black/60 text-white backdrop-blur-sm">
                      Thứ tự: {banner.sortOrder}
                    </span>
                    <span className={cn("px-2 py-0.5 rounded text-[11px] font-bold", status.color)}>
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Banner Details */}
                <CardContent className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-sm text-foreground line-clamp-1">
                      {banner.title || "Banner không đặt tiêu đề"}
                    </div>
                    {banner.linkUrl && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                        <ExternalLink className="w-3 h-3 text-primary flex-shrink-0" />
                        <span className="truncate">{banner.linkUrl}</span>
                      </div>
                    )}

                    {/* Duration */}
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-1">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      {banner.startAt || banner.endAt ? (
                        <span>
                          {banner.startAt ? new Date(banner.startAt).toLocaleDateString("vi-VN") : "Bắt đầu"} —{" "}
                          {banner.endAt ? new Date(banner.endAt).toLocaleDateString("vi-VN") : "Không giới hạn"}
                        </span>
                      ) : (
                        <span>Hiển thị liên tục (không hẹn giờ)</span>
                      )}
                    </div>
                  </div>

                  {/* Actions & Switch */}
                  <div className="flex items-center justify-between pt-3 border-t border-border mt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={banner.isActive}
                        onCheckedChange={() => handleToggleActive(banner)}
                        id={`switch-${banner.id}`}
                      />
                      <Label htmlFor={`switch-${banner.id}`} className="text-xs cursor-pointer">
                        {banner.isActive ? "Bật" : "Tắt"}
                      </Label>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(banner)}
                        className="h-8 px-2 text-xs"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1" />
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteConfirmBanner(banner)}
                        className="h-8 px-2 text-xs text-destructive hover:bg-destructive-surface hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Xóa
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingBanner ? "Chỉnh sửa Banner" : "Thêm Banner mới"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {/* Image Uploader */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold">
                Hình ảnh banner <span className="text-destructive">*</span> (Tỷ lệ khuyến nghị 16:9 hoặc 3:1)
              </Label>
              <ImageUploader
                images={imageUrl ? [{ url: imageUrl, sortOrder: 0 }] : []}
                onChange={(imgs) => setImageUrl(imgs[0]?.url || "")}
                maxImages={1}
              />
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="banner-title" className="text-xs font-semibold">
                Tiêu đề banner (Không bắt buộc)
              </Label>
              <Input
                id="banner-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Mùa hè sôi động - Giảm đến 30% Đồ gia dụng"
                className="text-xs"
              />
            </div>

            {/* Link URL */}
            <div className="space-y-1.5">
              <Label htmlFor="banner-link" className="text-xs font-semibold">
                Đường dẫn liên kết khi bấm vào banner
              </Label>
              <Input
                id="banner-link"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="VD: /danh-muc/noi-chao hoặc /khuyen-mai"
                className="text-xs"
              />
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5">
              <Label htmlFor="banner-sort" className="text-xs font-semibold">
                Thứ tự hiển thị (Số nhỏ hơn hiển thị trước)
              </Label>
              <Input
                id="banner-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="text-xs w-32"
              />
            </div>

            {/* Start & End Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="banner-start" className="text-xs font-semibold">
                  Ngày bắt đầu
                </Label>
                <Input
                  id="banner-start"
                  type="datetime-local"
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="banner-end" className="text-xs font-semibold">
                  Ngày kết thúc
                </Label>
                <Input
                  id="banner-end"
                  type="datetime-local"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3 pt-2">
              <Switch
                id="banner-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <Label htmlFor="banner-active" className="text-xs font-medium cursor-pointer">
                Kích hoạt hiển thị banner trên Storefront
              </Label>
            </div>

            <DialogFooter className="pt-4 border-t border-border flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary text-white hover:bg-primary-hover"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu banner"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmBanner} onOpenChange={(open) => !open && setDeleteConfirmBanner(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Xóa banner này?
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa banner{" "}
              <strong className="text-foreground">
                {deleteConfirmBanner?.title || "này"}
              </strong>
              ? Thao tác này sẽ gỡ bỏ banner ngay lập tức khỏi trang chủ website và không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4 flex gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmBanner(null)}
              disabled={isSubmitting}
            >
              Hủy bỏ
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Đang xóa...
                </>
              ) : (
                "Xóa banner"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
