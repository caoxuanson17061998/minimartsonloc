"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Tag,
  PlayCircle,
  Clock,
  StopCircle,
  Search,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  Ticket,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatVnd } from "@/shared/format";
import {
  togglePromotionActiveAction,
  deletePromotionAction,
} from "@/modules/promotion/promotion.actions";
import { Pagination } from "@/components/ui/pagination";
import type {
  PromotionItemDTO,
  PromotionStatsDTO,
  PromotionDerivedStatus,
} from "@/modules/promotion/types";

interface PromotionListProps {
  initialItems: PromotionItemDTO[];
  initialStats: PromotionStatsDTO;
}

const PAGE_SIZE = 10;

export function PromotionList({ initialItems, initialStats }: PromotionListProps) {
  const [items, setItems] = useState<PromotionItemDTO[]>(initialItems);
  const [stats, setStats] = useState<PromotionStatsDTO>(initialStats);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PromotionDerivedStatus>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "PERCENT" | "FIXED">("ALL");
  const [page, setPage] = useState(1);

  // Toggle switch state
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Delete dialog state
  const [deletingPromo, setDeletingPromo] = useState<PromotionItemDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Reset page khi thay đổi bộ lọc
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, typeFilter]);

  // Lọc client-side
  const filteredItems = items.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchCode = item.couponCode?.toLowerCase().includes(q) || false;
      if (!matchName && !matchCode) return false;
    }

    if (statusFilter !== "ALL") {
      if (item.derivedStatus !== statusFilter) return false;
    }

    if (typeFilter !== "ALL") {
      if (item.discountType !== typeFilter) return false;
    }

    return true;
  });

  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE) || 1;
  const displayedItems = filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Toggle Active/Inactive
  const handleToggleActive = async (item: PromotionItemDTO) => {
    setTogglingId(item.id);
    setActionError(null);

    const nextActive = !item.isActive;
    const res = await togglePromotionActiveAction(item.id, nextActive);

    setTogglingId(null);

    if (res.success && res.data) {
      const updated = res.data;
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, ...updated } : it))
      );

      // Cập nhật stats
      if (nextActive) {
        setStats((prev) => ({ ...prev, activeCount: prev.activeCount + 1 }));
      } else {
        setStats((prev) => ({
          ...prev,
          activeCount: Math.max(0, prev.activeCount - 1),
          expiredCount: prev.expiredCount + 1,
        }));
      }
    } else {
      setActionError(res.error || "Không thể cập nhật trạng thái khuyến mãi.");
    }
  };

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!deletingPromo) return;

    setIsDeleting(true);
    setActionError(null);

    const res = await deletePromotionAction(deletingPromo.id);
    setIsDeleting(false);

    if (res.success) {
      setItems((prev) => prev.filter((it) => it.id !== deletingPromo.id));
      setStats((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
        activeCount:
          deletingPromo.derivedStatus === "ACTIVE"
            ? Math.max(0, prev.activeCount - 1)
            : prev.activeCount,
        upcomingCount:
          deletingPromo.derivedStatus === "UPCOMING"
            ? Math.max(0, prev.upcomingCount - 1)
            : prev.upcomingCount,
        expiredCount:
          deletingPromo.derivedStatus === "EXPIRED"
            ? Math.max(0, prev.expiredCount - 1)
            : prev.expiredCount,
      }));
      setDeletingPromo(null);
    } else {
      setActionError(res.error || "Có lỗi xảy ra khi xóa khuyến mãi.");
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Create CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Khuyến mãi</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý các chương trình ưu đãi, giảm giá và mã voucher
          </p>
        </div>

        <Link href="/admin/khuyen-mai/tao-moi">
          <Button className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white font-semibold gap-2 shadow-sm">
            <Plus className="w-4 h-4" />
            Tạo khuyến mãi
          </Button>
        </Link>
      </div>

      {actionError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setActionError(null)}>
            Đóng
          </Button>
        </div>
      )}

      {/* 2. 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tổng KM */}
        <Card
          className={`cursor-pointer transition-all hover:border-slate-400 ${
            statusFilter === "ALL" ? "ring-2 ring-primary border-primary" : ""
          }`}
          onClick={() => setStatusFilter("ALL")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tổng khuyến mãi</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
              <Tag className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Đang chạy */}
        <Card
          className={`cursor-pointer transition-all hover:border-emerald-300 ${
            statusFilter === "ACTIVE" ? "ring-2 ring-emerald-500 border-emerald-500" : ""
          }`}
          onClick={() => setStatusFilter("ACTIVE")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Đang chạy</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-emerald-600">{stats.activeCount}</p>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  Active
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <PlayCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Sắp diễn ra */}
        <Card
          className={`cursor-pointer transition-all hover:border-blue-300 ${
            statusFilter === "UPCOMING" ? "ring-2 ring-blue-500 border-blue-500" : ""
          }`}
          onClick={() => setStatusFilter("UPCOMING")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Sắp diễn ra</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-blue-600">{stats.upcomingCount}</p>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                  Upcoming
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Đã kết thúc */}
        <Card
          className={`cursor-pointer transition-all hover:border-slate-300 ${
            statusFilter === "EXPIRED" ? "ring-2 ring-slate-500 border-slate-500" : ""
          }`}
          onClick={() => setStatusFilter("EXPIRED")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Đã kết thúc</p>
              <div className="flex items-baseline gap-2 mt-1">
                <p className="text-2xl font-bold text-slate-600">{stats.expiredCount}</p>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Ended
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <StopCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Toolbar & Filters */}
      <Card className="p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên khuyến mãi, mã voucher..."
              className="pl-9"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Trạng thái select */}
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | PromotionDerivedStatus)}
              className="w-auto text-xs"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang chạy</option>
              <option value="UPCOMING">Sắp diễn ra</option>
              <option value="EXPIRED">Đã kết thúc</option>
            </Select>

            {/* Loại giảm select */}
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "ALL" | "PERCENT" | "FIXED")}
              className="w-auto text-xs"
            >
              <option value="ALL">Tất cả loại</option>
              <option value="PERCENT">Giảm theo %</option>
              <option value="FIXED">Giảm số tiền</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* 4. Table & Cards */}
      {filteredItems.length === 0 ? (
        /* Empty State */
        <Card className="p-12 text-center shadow-xs">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground mb-4">
            <Ticket className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Không tìm thấy khuyến mãi</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-6">
            Chưa có chương trình khuyến mãi nào phù hợp với điều kiện tìm kiếm hoặc bộ lọc hiện tại.
          </p>
          {(searchQuery || statusFilter !== "ALL" || typeFilter !== "ALL") && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("ALL");
                setTypeFilter("ALL");
              }}
            >
              Xóa bộ lọc
            </Button>
          )}
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden md:block shadow-xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên chương trình / Mã</TableHead>
                  <TableHead>Loại & Mức giảm</TableHead>
                  <TableHead>Phạm vi</TableHead>
                  <TableHead>Lượt dùng</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-center">Bật/Tắt</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedItems.map((item) => {
                  const isToggling = togglingId === item.id;
                  const usePercent =
                    item.maxUses && item.maxUses > 0
                      ? Math.min(100, Math.round((item.usedCount / item.maxUses) * 100))
                      : 0;

                  return (
                    <TableRow key={item.id}>
                      {/* Tên & Mã */}
                      <TableCell>
                        <p className="font-semibold text-foreground leading-snug">{item.name}</p>
                        {item.couponCode ? (
                          <Badge variant="coupon" className="mt-1">
                            {item.couponCode}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">Tự động áp dụng</span>
                        )}
                      </TableCell>

                      {/* Loại & Mức giảm */}
                      <TableCell>
                        <span className="font-bold text-foreground text-base">
                          {item.discountType === "PERCENT"
                            ? `-${item.discountValue}%`
                            : `-${formatVnd(item.discountValue)}`}
                        </span>
                        {item.minOrderValue && item.minOrderValue > 0 && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Đơn từ {formatVnd(item.minOrderValue)}
                          </p>
                        )}
                      </TableCell>

                      {/* Phạm vi */}
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {item.targetLabels.slice(0, 2).map((label, idx) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="text-xs font-normal"
                            >
                              {label}
                            </Badge>
                          ))}
                          {item.targetLabels.length > 2 && (
                            <span className="text-xs text-muted-foreground">
                              +{item.targetLabels.length - 2} khác
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Lượt dùng */}
                      <TableCell>
                        {item.maxUses !== null ? (
                          <div className="w-28">
                            <div className="w-full bg-muted rounded-full h-1.5 mb-1 overflow-hidden">
                              <div
                                className="bg-primary h-1.5 rounded-full"
                                style={{ width: `${usePercent}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {item.usedCount} / {item.maxUses}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Không giới hạn</span>
                        )}
                      </TableCell>

                      {/* Thời gian */}
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        <p>{formatDate(item.startAt)}</p>
                        <p className="text-muted-foreground/70 mt-0.5">{formatDate(item.endAt)}</p>
                      </TableCell>

                      {/* Trạng thái */}
                      <TableCell>
                        {item.derivedStatus === "ACTIVE" && (
                          <Badge variant="success">
                            Đang chạy
                          </Badge>
                        )}
                        {item.derivedStatus === "UPCOMING" && (
                          <Badge variant="info">
                            Sắp diễn ra
                          </Badge>
                        )}
                        {item.derivedStatus === "EXPIRED" && (
                          <Badge variant="secondary">
                            Đã kết thúc
                          </Badge>
                        )}
                      </TableCell>

                      {/* Switch Bật/Tắt */}
                      <TableCell className="text-center">
                        <Switch
                          checked={item.isActive}
                          disabled={isToggling}
                          onCheckedChange={() => handleToggleActive(item)}
                        />
                      </TableCell>

                      {/* Thao tác */}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            title="Chỉnh sửa"
                          >
                            <Link href={`/admin/khuyen-mai/${item.id}`}>
                              <Edit2 className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingPromo(item)}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive-surface"
                            title="Xóa"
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

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {displayedItems.map((item) => {
              const isToggling = togglingId === item.id;
              const usePercent =
                item.maxUses && item.maxUses > 0
                  ? Math.min(100, Math.round((item.usedCount / item.maxUses) * 100))
                  : 0;

              return (
                <Card key={item.id} className="shadow-xs">
                  <CardContent className="p-4 space-y-3">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="font-bold text-foreground text-base">{item.name}</h4>
                        {item.couponCode ? (
                          <Badge variant="outline" className="mt-1 bg-accent-surface text-accent border-accent/30 font-bold">
                            {item.couponCode}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">Tự động áp dụng</span>
                        )}
                      </div>

                      {/* Status */}
                      {item.derivedStatus === "ACTIVE" && (
                        <Badge variant="success">
                          Đang chạy
                        </Badge>
                      )}
                      {item.derivedStatus === "UPCOMING" && (
                        <Badge variant="info">
                          Sắp diễn ra
                        </Badge>
                      )}
                      {item.derivedStatus === "EXPIRED" && (
                        <Badge variant="secondary">
                          Đã kết thúc
                        </Badge>
                      )}
                    </div>

                    {/* Content */}
                    <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-border">
                      <div>
                        <p className="text-muted-foreground">Mức giảm</p>
                        <p className="font-bold text-foreground text-sm mt-0.5">
                          {item.discountType === "PERCENT"
                            ? `-${item.discountValue}%`
                            : `-${formatVnd(item.discountValue)}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Lượt dùng</p>
                        <p className="font-medium text-foreground text-xs mt-0.5">
                          {item.maxUses !== null ? `${item.usedCount}/${item.maxUses} (${usePercent}%)` : "Không giới hạn"}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-muted-foreground">
                          Phạm vi: <span className="font-medium text-foreground">{item.targetLabels.join(", ") || "Toàn bộ đơn"}</span>
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.startAt)} - {formatDate(item.endAt)}
                        </p>
                      </div>
                    </div>

                    {/* Footer action */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.isActive}
                          disabled={isToggling}
                          onCheckedChange={() => handleToggleActive(item)}
                        />
                        <span className="text-xs text-muted-foreground">
                          {item.isActive ? "Đang bật" : "Đã tắt"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm" className="h-8 px-3 text-xs gap-1">
                          <Link href={`/admin/khuyen-mai/${item.id}`}>
                            <Edit2 className="w-3.5 h-3.5" />
                            Sửa
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingPromo(item)}
                          className="h-8 w-8 text-destructive hover:bg-destructive-surface"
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

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filteredItems.length}
            pageSize={PAGE_SIZE}
            itemLabel="khuyến mãi"
            onPageChange={setPage}
          />
        </>
      )}

      {/* 5. Delete Confirmation Dialog */}
      <Dialog open={!!deletingPromo} onOpenChange={(open) => !open && setDeletingPromo(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Xác nhận xóa khuyến mãi
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa chương trình khuyến mãi{" "}
              <strong className="text-slate-900 font-semibold">
                &ldquo;{deletingPromo?.name}&rdquo;
              </strong>
              ? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeletingPromo(null)}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Đang xóa...
                </>
              ) : (
                "Xóa vĩnh viễn"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
