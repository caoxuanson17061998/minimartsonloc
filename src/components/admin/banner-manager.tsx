"use client";

import React, { useState, useEffect, useMemo } from "react";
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
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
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
  Pencil,
  Trash2,
  Image as ImageIcon,
  ExternalLink,
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  PlayCircle,
  Clock,
  StopCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BannerManagerProps {
  banners?: Banner[];
  initialBanners?: Banner[];
}

type BannerDerivedStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "INACTIVE";

function getBannerStatus(banner: Banner): {
  status: BannerDerivedStatus;
  label: string;
  variant: "success" | "info" | "secondary" | "muted";
  colorClass: string;
} {
  if (!banner.isActive) {
    return {
      status: "INACTIVE",
      label: "Đã tắt",
      variant: "muted",
      colorClass: "bg-muted text-muted-foreground border-border",
    };
  }
  const now = new Date();
  if (banner.startAt && new Date(banner.startAt) > now) {
    return {
      status: "UPCOMING",
      label: "Sắp diễn ra",
      variant: "info",
      colorClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300",
    };
  }
  if (banner.endAt && new Date(banner.endAt) < now) {
    return {
      status: "EXPIRED",
      label: "Hết hạn",
      variant: "secondary",
      colorClass: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400",
    };
  }
  return {
    status: "ACTIVE",
    label: "Đang chạy",
    variant: "success",
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300",
  };
}

function formatDateForInput(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => n.toString().padStart(2, "0");
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatDateDisplay(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BannerManager({ banners: propBanners, initialBanners }: BannerManagerProps) {
  const router = useRouter();
  const sourceBanners = initialBanners ?? propBanners ?? [];
  const [banners, setBanners] = useState<Banner[]>(sourceBanners);

  // Sync state when props change
  useEffect(() => {
    if (initialBanners) {
      setBanners(initialBanners);
    } else if (propBanners) {
      setBanners(propBanners);
    }
  }, [initialBanners, propBanners]);

  // Dialogs
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [deleteConfirmBanner, setDeleteConfirmBanner] = useState<Banner | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | BannerDerivedStatus>("ALL");

  // Notifications & Loading
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Form state
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Auto-dismiss success notification after 5s
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Statistics
  const stats = useMemo(() => {
    let active = 0;
    let upcoming = 0;
    let expired = 0;
    let inactive = 0;

    banners.forEach((b) => {
      const st = getBannerStatus(b);
      if (st.status === "ACTIVE") active++;
      else if (st.status === "UPCOMING") upcoming++;
      else if (st.status === "EXPIRED") expired++;
      else if (st.status === "INACTIVE") inactive++;
    });

    return {
      total: banners.length,
      active,
      upcoming,
      expiredOrInactive: expired + inactive,
    };
  }, [banners]);

  // Filtered banners
  const filteredBanners = useMemo(() => {
    return banners.filter((b) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title ? b.title.toLowerCase().includes(q) : false;
        const matchLink = b.linkUrl ? b.linkUrl.toLowerCase().includes(q) : false;
        if (!matchTitle && !matchLink) return false;
      }

      if (statusFilter !== "ALL") {
        const currentStatus = getBannerStatus(b).status;
        if (currentStatus !== statusFilter) return false;
      }

      return true;
    });
  }, [banners, searchQuery, statusFilter]);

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
    setStartAt(formatDateForInput(banner.startAt));
    setEndAt(formatDateForInput(banner.endAt));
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

    if (startAt && endAt && new Date(startAt) > new Date(endAt)) {
      setErrorMessage("Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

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
        if (!res.success || !res.data) {
          setErrorMessage(res.error || "Cập nhật banner thất bại.");
          setIsSubmitting(false);
          return;
        }

        // Cập nhật state trực tiếp ngay lập tức
        setBanners((prev) =>
          prev
            .map((b) => (b.id === res.data!.id ? res.data! : b))
            .sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setSuccessMessage(`Đã cập nhật banner "${res.data.title || "Banner"}" thành công.`);
      } else {
        const res = await createBannerAction(payload);
        if (!res.success || !res.data) {
          setErrorMessage(res.error || "Tạo banner thất bại.");
          setIsSubmitting(false);
          return;
        }

        // Thêm mới banner vào state trực tiếp ngay lập tức
        setBanners((prev) =>
          [...prev, res.data!].sort((a, b) => a.sortOrder - b.sortOrder)
        );
        setSuccessMessage(`Đã thêm mới banner "${res.data.title || "Banner"}" thành công.`);
      }

      setIsDialogOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Đã xảy ra lỗi khi lưu banner.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    setTogglingId(banner.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await toggleBannerActiveAction(banner.id);
      if (res.success && res.data) {
        setBanners((prev) =>
          prev.map((b) => (b.id === banner.id ? res.data! : b))
        );
        setSuccessMessage(
          res.data.isActive
            ? `Đã bật hiển thị banner "${banner.title || "này"}".`
            : `Đã tắt hiển thị banner "${banner.title || "này"}".`
        );
        router.refresh();
      } else {
        setErrorMessage(res.error || "Không thể đổi trạng thái banner.");
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Đã xảy ra lỗi.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmBanner) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await deleteBannerAction(deleteConfirmBanner.id);
      if (res.success) {
        const deletedTitle = deleteConfirmBanner.title || "Banner";
        setBanners((prev) => prev.filter((b) => b.id !== deleteConfirmBanner.id));
        setSuccessMessage(`Đã xóa banner "${deletedTitle}" thành công.`);
        setDeleteConfirmBanner(null);
        router.refresh();
      } else {
        setErrorMessage(res.error || "Không thể xóa banner.");
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Đã xảy ra lỗi khi xóa banner.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Create CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Quản lý Banner trang chủ
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Quản lý hình ảnh và banner khuyến mãi hiển thị dạng carousel tại trang chủ khách hàng.
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-semibold gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm banner mới</span>
        </Button>
      </div>

      {/* 2. Global Feedback Alerts */}
      {!isDialogOpen && errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <AlertDescription className="flex items-center justify-between">
            <span>{errorMessage}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setErrorMessage(null)}
              className="h-6 px-2 text-xs"
            >
              Đóng
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {successMessage && (
        <Alert className="border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <AlertDescription className="flex items-center justify-between">
            <span>{successMessage}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSuccessMessage(null)}
              className="h-6 px-2 text-xs text-emerald-700 hover:text-emerald-800"
            >
              Đóng
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* 3. Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tổng Banner */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:border-slate-400 shadow-xs",
            statusFilter === "ALL" ? "ring-2 ring-primary border-primary" : ""
          )}
          onClick={() => setStatusFilter("ALL")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Tổng banner</p>
              <p className="text-2xl font-bold text-foreground mt-1">{stats.total}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary-surface flex items-center justify-center text-primary">
              <ImageIcon className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Đang chạy */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:border-emerald-300 shadow-xs",
            statusFilter === "ACTIVE" ? "ring-2 ring-emerald-500 border-emerald-500" : ""
          )}
          onClick={() => setStatusFilter("ACTIVE")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Đang chạy</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.active}</p>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Active
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <PlayCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Sắp diễn ra */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:border-blue-300 shadow-xs",
            statusFilter === "UPCOMING" ? "ring-2 ring-blue-500 border-blue-500" : ""
          )}
          onClick={() => setStatusFilter("UPCOMING")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Sắp diễn ra</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.upcoming}</p>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                  Upcoming
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Đã tắt / Hết hạn */}
        <Card
          className={cn(
            "cursor-pointer transition-all hover:border-slate-300 shadow-xs",
            statusFilter === "INACTIVE" || statusFilter === "EXPIRED" ? "ring-2 ring-slate-500 border-slate-500" : ""
          )}
          onClick={() => setStatusFilter(statusFilter === "INACTIVE" ? "EXPIRED" : "INACTIVE")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Đã tắt / Hết hạn</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-slate-600 dark:text-slate-400">{stats.expiredOrInactive}</p>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  Inactive
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <StopCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Toolbar & Search & Filters */}
      <Card className="p-4 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tiêu đề banner, đường dẫn liên kết..."
              className="pl-9 text-xs sm:text-sm"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground hidden sm:inline-block" />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | BannerDerivedStatus)}
              className="w-full sm:w-48 text-xs"
            >
              <option value="ALL">Tất cả trạng thái ({banners.length})</option>
              <option value="ACTIVE">Đang chạy ({stats.active})</option>
              <option value="UPCOMING">Sắp diễn ra ({stats.upcoming})</option>
              <option value="EXPIRED">Đã hết hạn</option>
              <option value="INACTIVE">Đã tắt</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* 5. Main Content: Table & Mobile Cards */}
      {filteredBanners.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <ImageIcon className="w-7 h-7 opacity-60" />
            </div>
            <div className="text-base font-semibold text-foreground">
              {banners.length === 0 ? "Chưa có banner nào" : "Không tìm thấy banner phù hợp"}
            </div>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              {banners.length === 0
                ? "Thêm banner để làm nổi bật các chương trình khuyến mãi và nhóm hàng trên trang chủ."
                : "Không có banner nào khớp với từ khóa tìm kiếm hoặc bộ lọc hiện tại."}
            </p>
            {banners.length === 0 ? (
              <Button onClick={openCreateDialog} size="sm" className="bg-primary hover:bg-primary-hover text-white font-semibold mt-2">
                <Plus className="w-4 h-4 mr-1.5" />
                Thêm banner đầu tiên
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("ALL");
                }}
                className="mt-2"
              >
                Xóa bộ lọc tìm kiếm
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Card className="shadow-xs overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16 text-center">STT</TableHead>
                    <TableHead className="w-40">Hình ảnh</TableHead>
                    <TableHead className="min-w-[220px]">Chi tiết banner</TableHead>
                    <TableHead className="w-48">Thời gian áp dụng</TableHead>
                    <TableHead className="w-32 text-center">Trạng thái</TableHead>
                    <TableHead className="w-24 text-center">Hiển thị</TableHead>
                    <TableHead className="w-28 text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBanners.map((banner) => {
                    const status = getBannerStatus(banner);
                    const isToggling = togglingId === banner.id;

                    return (
                      <TableRow key={banner.id} className="group">
                        {/* Thứ tự */}
                        <TableCell className="text-center font-bold text-muted-foreground">
                          {banner.sortOrder}
                        </TableCell>

                        {/* Thumbnail */}
                        <TableCell>
                          <div className="relative aspect-[16/9] w-36 bg-muted/80 rounded-lg overflow-hidden border border-border flex items-center justify-center shrink-0 shadow-xs">
                            {banner.imageUrl ? (
                              <Image
                                src={banner.imageUrl}
                                alt={banner.title || "Banner"}
                                fill
                                sizes="144px"
                                className="object-cover group-hover:scale-105 transition-transform duration-200"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center text-muted-foreground">
                                <ImageIcon className="w-5 h-5 opacity-40 mb-0.5" />
                                <span className="text-[10px]">Chưa có ảnh</span>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Chi tiết Banner */}
                        <TableCell>
                          <div className="space-y-1 max-w-md">
                            <p className="font-semibold text-foreground text-sm leading-snug line-clamp-2">
                              {banner.title || "Banner không đặt tiêu đề"}
                            </p>
                            {banner.linkUrl ? (
                              <a
                                href={banner.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-primary hover:underline flex items-center gap-1 font-mono truncate"
                                title={banner.linkUrl}
                              >
                                <ExternalLink className="w-3 h-3 shrink-0" />
                                <span className="truncate">{banner.linkUrl}</span>
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">
                                Không gắn liên kết
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Thời gian */}
                        <TableCell className="text-xs text-muted-foreground">
                          {banner.startAt || banner.endAt ? (
                            <div className="space-y-0.5 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span className="font-medium text-foreground">Từ:</span>
                                <span>{banner.startAt ? formatDateDisplay(banner.startAt) : "Bắt đầu ngay"}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-medium text-foreground">Đến:</span>
                                <span>{banner.endAt ? formatDateDisplay(banner.endAt) : "Vô thời hạn"}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              Hiển thị liên tục
                            </span>
                          )}
                        </TableCell>

                        {/* Trạng thái */}
                        <TableCell className="text-center">
                          <span
                            className={cn(
                              "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap",
                              status.colorClass
                            )}
                          >
                            {status.label}
                          </span>
                        </TableCell>

                        {/* Switch Bật / Tắt */}
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            {isToggling ? (
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            ) : (
                              <Switch
                                checked={banner.isActive}
                                onCheckedChange={() => handleToggleActive(banner)}
                                id={`switch-table-${banner.id}`}
                                title={banner.isActive ? "Bấm để tắt hiển thị" : "Bấm để bật hiển thị"}
                              />
                            )}
                          </div>
                        </TableCell>

                        {/* Thao tác */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => openEditDialog(banner)}
                              title="Chỉnh sửa banner"
                              className="text-muted-foreground hover:text-primary hover:bg-primary-surface"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => setDeleteConfirmBanner(banner)}
                              title="Xóa banner"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive-surface"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden space-y-3">
            {filteredBanners.map((banner) => {
              const status = getBannerStatus(banner);
              const isToggling = togglingId === banner.id;

              return (
                <Card key={banner.id} className="overflow-hidden shadow-xs border border-border">
                  {/* Image Preview on Mobile */}
                  <div className="relative aspect-[16/9] w-full bg-muted/80 border-b border-border">
                    {banner.imageUrl ? (
                      <Image
                        src={banner.imageUrl}
                        alt={banner.title || "Banner"}
                        fill
                        sizes="100vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                        <ImageIcon className="w-6 h-6 opacity-40 mb-1" />
                        <span className="text-xs">Chưa có ảnh</span>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 z-10">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-black/70 text-white backdrop-blur-xs">
                        #{banner.sortOrder}
                      </span>
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold border", status.colorClass)}>
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <CardContent className="p-4 space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-bold text-foreground text-sm line-clamp-1">
                        {banner.title || "Banner không đặt tiêu đề"}
                      </h4>
                      {banner.linkUrl && (
                        <p className="text-xs text-primary font-mono truncate flex items-center gap-1">
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{banner.linkUrl}</span>
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {banner.startAt || banner.endAt ? (
                          <span>
                            {banner.startAt ? formatDateDisplay(banner.startAt) : "Bắt đầu"} —{" "}
                            {banner.endAt ? formatDateDisplay(banner.endAt) : "Vô thời hạn"}
                          </span>
                        ) : (
                          <span>Hiển thị liên tục (không hẹn giờ)</span>
                        )}
                      </p>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div className="flex items-center gap-2">
                        {isToggling ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <Switch
                            checked={banner.isActive}
                            onCheckedChange={() => handleToggleActive(banner)}
                            id={`switch-mobile-${banner.id}`}
                          />
                        )}
                        <Label htmlFor={`switch-mobile-${banner.id}`} className="text-xs cursor-pointer">
                          {banner.isActive ? "Đang bật" : "Đang tắt"}
                        </Label>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(banner)}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteConfirmBanner(banner)}
                          className="h-8 px-2 text-xs text-destructive hover:bg-destructive-surface"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* 6. Create / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingBanner ? "Chỉnh sửa Banner" : "Thêm Banner mới"}
            </DialogTitle>
            <DialogDescription>
              Tải lên hình ảnh quảng cáo và cấu hình liên kết, lịch trình hiển thị trên trang chủ.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {/* Image Uploader */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold">
                Hình ảnh banner <span className="text-destructive">*</span>
              </Label>
              <ImageUploader
                images={imageUrl ? [{ url: imageUrl, sortOrder: 0 }] : []}
                onChange={(imgs) => setImageUrl(imgs[0]?.url || "")}
                maxImages={1}
                aspectRatio="banner"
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
                className="text-xs sm:text-sm"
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
                className="text-xs sm:text-sm"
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
                className="text-xs sm:text-sm w-32"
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
                  className="text-xs sm:text-sm"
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
                  className="text-xs sm:text-sm"
                />
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border mt-2">
              <Switch
                id="banner-active-dialog"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
              <div>
                <Label htmlFor="banner-active-dialog" className="text-xs font-semibold cursor-pointer block">
                  Kích hoạt hiển thị banner
                </Label>
                <span className="text-[11px] text-muted-foreground block">
                  Banner sẽ xuất hiện trên slider trang chủ nếu nằm trong thời gian áp dụng.
                </span>
              </div>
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
                className="bg-primary hover:bg-primary-hover text-white font-semibold"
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

      {/* 7. Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmBanner}
        onOpenChange={(open) => !open && setDeleteConfirmBanner(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5 text-destructive" />
              Xác nhận xóa banner
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa banner{" "}
              <strong className="text-foreground">
                &ldquo;{deleteConfirmBanner?.title || "này"}&rdquo;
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
