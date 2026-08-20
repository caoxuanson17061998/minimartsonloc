"use client";

import { useState } from "react";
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
import { Card, CardContent } from "@/components/ui/card";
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
import type {
  PromotionItemDTO,
  PromotionStatsDTO,
  PromotionDerivedStatus,
} from "@/modules/promotion/types";

interface PromotionListProps {
  initialItems: PromotionItemDTO[];
  initialStats: PromotionStatsDTO;
}

export function PromotionList({ initialItems, initialStats }: PromotionListProps) {
  const [items, setItems] = useState<PromotionItemDTO[]>(initialItems);
  const [stats, setStats] = useState<PromotionStatsDTO>(initialStats);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PromotionDerivedStatus>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "PERCENT" | "FIXED">("ALL");

  // Toggle switch state
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Delete dialog state
  const [deletingPromo, setDeletingPromo] = useState<PromotionItemDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên khuyến mãi, mã voucher..."
            className="pl-9 bg-slate-50 border-slate-200 focus:bg-white"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Trạng thái select */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | PromotionDerivedStatus)}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang chạy</option>
            <option value="UPCOMING">Sắp diễn ra</option>
            <option value="EXPIRED">Đã kết thúc</option>
          </select>

          {/* Loại giảm select */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "ALL" | "PERCENT" | "FIXED")}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="ALL">Tất cả loại</option>
            <option value="PERCENT">Giảm theo %</option>
            <option value="FIXED">Giảm số tiền</option>
          </select>
        </div>
      </div>

      {/* 4. Table & Cards */}
      {filteredItems.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
            <Ticket className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Không tìm thấy khuyến mãi</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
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
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Tên chương trình / Mã</th>
                  <th className="py-3.5 px-4">Loại & Mức giảm</th>
                  <th className="py-3.5 px-4">Phạm vi</th>
                  <th className="py-3.5 px-4">Lượt dùng</th>
                  <th className="py-3.5 px-4">Thời gian</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-center">Bật/Tắt</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isToggling = togglingId === item.id;
                  const usePercent =
                    item.maxUses && item.maxUses > 0
                      ? Math.min(100, Math.round((item.usedCount / item.maxUses) * 100))
                      : 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Tên & Mã */}
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 leading-snug">{item.name}</p>
                        {item.couponCode ? (
                          <span className="inline-block mt-1 bg-[#FFF0E6] text-accent border border-[#FED7AA] px-2 py-0.5 rounded text-xs font-bold tracking-wide">
                            {item.couponCode}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Tự động áp dụng</span>
                        )}
                      </td>

                      {/* Loại & Mức giảm */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 text-base">
                          {item.discountType === "PERCENT"
                            ? `-${item.discountValue}%`
                            : `-${formatVnd(item.discountValue)}`}
                        </span>
                        {item.minOrderValue && item.minOrderValue > 0 && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            Đơn từ {formatVnd(item.minOrderValue)}
                          </p>
                        )}
                      </td>

                      {/* Phạm vi */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {item.targetLabels.slice(0, 2).map((label, idx) => (
                            <span
                              key={idx}
                              className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs"
                            >
                              {label}
                            </span>
                          ))}
                          {item.targetLabels.length > 2 && (
                            <span className="text-xs text-slate-400">
                              +{item.targetLabels.length - 2} khác
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Lượt dùng */}
                      <td className="py-3.5 px-4">
                        {item.maxUses !== null ? (
                          <div className="w-28">
                            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-1 overflow-hidden">
                              <div
                                className="bg-primary h-1.5 rounded-full"
                                style={{ width: `${usePercent}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {item.usedCount} / {item.maxUses}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-600">Không giới hạn</span>
                        )}
                      </td>

                      {/* Thời gian */}
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        <p>{formatDate(item.startAt)}</p>
                        <p className="text-slate-400 mt-0.5">{formatDate(item.endAt)}</p>
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3.5 px-4">
                        {item.derivedStatus === "ACTIVE" && (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Đang chạy
                          </span>
                        )}
                        {item.derivedStatus === "UPCOMING" && (
                          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            Sắp diễn ra
                          </span>
                        )}
                        {item.derivedStatus === "EXPIRED" && (
                          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            Đã kết thúc
                          </span>
                        )}
                      </td>

                      {/* Switch Bật/Tắt */}
                      <td className="py-3.5 px-4 text-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isActive}
                            disabled={isToggling}
                            onChange={() => handleToggleActive(item)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                        </label>
                      </td>

                      {/* Thao tác */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/admin/khuyen-mai/${item.id}`}>
                            <button
                              type="button"
                              className="p-1.5 rounded hover:bg-slate-100 text-slate-600 hover:text-primary transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeletingPromo(item)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-600 hover:text-destructive transition-colors"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {filteredItems.map((item) => {
              const isToggling = togglingId === item.id;
              const usePercent =
                item.maxUses && item.maxUses > 0
                  ? Math.min(100, Math.round((item.usedCount / item.maxUses) * 100))
                  : 0;

              return (
                <Card key={item.id} className="border-slate-200 shadow-xs">
                  <CardContent className="p-4 space-y-3">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 text-base">{item.name}</h4>
                        {item.couponCode ? (
                          <span className="inline-block mt-1 bg-[#FFF0E6] text-accent border border-[#FED7AA] px-2 py-0.5 rounded text-xs font-bold tracking-wide">
                            {item.couponCode}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Tự động áp dụng</span>
                        )}
                      </div>

                      {/* Status */}
                      {item.derivedStatus === "ACTIVE" && (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                          Đang chạy
                        </span>
                      )}
                      {item.derivedStatus === "UPCOMING" && (
                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                          Sắp diễn ra
                        </span>
                      )}
                      {item.derivedStatus === "EXPIRED" && (
                        <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-semibold">
                          Đã kết thúc
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100">
                      <div>
                        <p className="text-slate-500">Mức giảm</p>
                        <p className="font-bold text-slate-900 text-sm mt-0.5">
                          {item.discountType === "PERCENT"
                            ? `-${item.discountValue}%`
                            : `-${formatVnd(item.discountValue)}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Lượt dùng</p>
                        <p className="font-medium text-slate-800 text-xs mt-0.5">
                          {item.maxUses !== null ? `${item.usedCount}/${item.maxUses} (${usePercent}%)` : "Không giới hạn"}
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-slate-500">
                          Phạm vi: <span className="font-medium text-slate-800">{item.targetLabels.join(", ") || "Toàn bộ đơn"}</span>
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.startAt)} - {formatDate(item.endAt)}
                        </p>
                      </div>
                    </div>

                    {/* Footer action */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isActive}
                            disabled={isToggling}
                            onChange={() => handleToggleActive(item)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                        </label>
                        <span className="text-xs text-slate-500">
                          {item.isActive ? "Đang bật" : "Đã tắt"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/admin/khuyen-mai/${item.id}`}>
                          <Button variant="outline" size="sm" className="h-9 px-3 text-xs gap-1">
                            <Edit2 className="w-3.5 h-3.5" />
                            Sửa
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingPromo(item)}
                          className="h-9 px-2 text-xs text-destructive hover:bg-red-50"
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
