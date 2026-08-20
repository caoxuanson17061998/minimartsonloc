"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Search,
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  History,
  Plus,
  Minus,
  Save,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatVnd } from "@/shared/format";
import { updateStockAction, getInventoryLogsAction } from "@/modules/inventory/inventory.actions";
import type {
  InventoryItemDTO,
  InventoryStatsDTO,
  InventoryLogDTO,
  StockStatus,
} from "@/modules/inventory/types";

interface InventoryManagerProps {
  initialItems: InventoryItemDTO[];
  initialStats: InventoryStatsDTO;
  lowStockThreshold: number;
}

export function InventoryManager({
  initialItems,
  initialStats,
  lowStockThreshold,
}: InventoryManagerProps) {
  const [items, setItems] = useState<InventoryItemDTO[]>(initialItems);
  const [stats, setStats] = useState<InventoryStatsDTO>(initialStats);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | StockStatus>("ALL");
  const [sortBy, setSortBy] = useState<"stock_asc" | "stock_desc" | "name_asc">("stock_asc");

  // State quản lý số lượng đang sửa trên từng item
  const [editingStock, setEditingStock] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    initialItems.forEach((item) => {
      initial[item.variantId] = item.stockQty;
    });
    return initial;
  });

  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);
  const [saveSuccessId, setSaveSuccessId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // History Modal
  const [selectedVariantForLogs, setSelectedVariantForLogs] = useState<InventoryItemDTO | null>(null);
  const [logs, setLogs] = useState<InventoryLogDTO[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // Lọc và sắp xếp client-side cho mượt mà
  const filteredItems = items
    .filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.productName.toLowerCase().includes(q);
        const matchVariant = item.optionValue?.toLowerCase().includes(q) || false;
        const matchCategory = item.categoryName.toLowerCase().includes(q);
        if (!matchName && !matchVariant && !matchCategory) return false;
      }

      if (statusFilter !== "ALL") {
        if (item.stockStatus !== statusFilter) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "stock_asc") {
        return a.stockQty - b.stockQty;
      }
      if (sortBy === "stock_desc") {
        return b.stockQty - a.stockQty;
      }
      return a.productName.localeCompare(b.productName, "vi");
    });

  // Điều chỉnh số lượng
  const handleStockChange = (variantId: string, delta: number) => {
    setEditingStock((prev) => {
      const current = prev[variantId] ?? 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [variantId]: next };
    });
  };

  const handleInputChange = (variantId: string, value: string) => {
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
      setEditingStock((prev) => ({ ...prev, [variantId]: 0 }));
    } else {
      setEditingStock((prev) => ({ ...prev, [variantId]: Math.max(0, parsed) }));
    }
  };

  // Lưu số lượng tồn kho
  const handleSaveStock = async (item: InventoryItemDTO) => {
    const newQty = editingStock[item.variantId] ?? item.stockQty;
    if (newQty === item.stockQty) return;

    setSavingVariantId(item.variantId);
    setActionError(null);

    const res = await updateStockAction({
      variantId: item.variantId,
      newQty,
      reason: "MANUAL",
    });

    setSavingVariantId(null);

    if (res.success && res.data) {
      const updatedStatus = res.data.stockStatus;
      setItems((prev) =>
        prev.map((it) =>
          it.variantId === item.variantId
            ? { ...it, stockQty: newQty, stockStatus: updatedStatus, updatedAt: new Date() }
            : it
        )
      );

      // Cập nhật stats
      recalculateStats(item.variantId, newQty, updatedStatus);

      setSaveSuccessId(item.variantId);
      setTimeout(() => setSaveSuccessId(null), 2000);
    } else {
      setActionError(res.error || "Có lỗi xảy ra khi lưu tồn kho.");
      // Rollback
      setEditingStock((prev) => ({ ...prev, [item.variantId]: item.stockQty }));
    }
  };

  const recalculateStats = (variantId: string, newQty: number, newStatus: StockStatus) => {
    setStats((prev) => {
      const oldItem = items.find((i) => i.variantId === variantId);
      if (!oldItem) return prev;

      let inStockDelta = 0;
      let lowStockDelta = 0;
      let outOfStockDelta = 0;

      // Giảm count cũ
      if (oldItem.stockStatus === "IN_STOCK") inStockDelta -= 1;
      else if (oldItem.stockStatus === "LOW_STOCK") lowStockDelta -= 1;
      else if (oldItem.stockStatus === "OUT_OF_STOCK") outOfStockDelta -= 1;

      // Tăng count mới
      if (newStatus === "IN_STOCK") inStockDelta += 1;
      else if (newStatus === "LOW_STOCK") lowStockDelta += 1;
      else if (newStatus === "OUT_OF_STOCK") outOfStockDelta += 1;

      return {
        ...prev,
        inStockCount: prev.inStockCount + inStockDelta,
        lowStockCount: prev.lowStockCount + lowStockDelta,
        outOfStockCount: prev.outOfStockCount + outOfStockDelta,
      };
    });
  };

  // Mở modal xem lịch sử
  const handleOpenLogs = async (item: InventoryItemDTO) => {
    setSelectedVariantForLogs(item);
    setLoadingLogs(true);
    setLogs([]);

    const res = await getInventoryLogsAction(item.variantId);
    setLoadingLogs(false);

    if (res.success && res.data) {
      setLogs(res.data);
    }
  };

  const formatReason = (reason: string) => {
    switch (reason) {
      case "MANUAL":
        return "Cập nhật thủ công";
      case "ORDER_CONFIRMED":
        return "Xác nhận đơn hàng (trừ kho)";
      case "ORDER_CANCELLED":
        return "Hủy đơn hàng (hoàn kho)";
      default:
        return reason;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tổng biến thể */}
        <Card
          className={`cursor-pointer transition-all hover:border-slate-400 ${
            statusFilter === "ALL" ? "ring-2 ring-primary border-primary" : ""
          }`}
          onClick={() => setStatusFilter("ALL")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tổng mặt hàng</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalVariants}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
              <Package className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Còn hàng */}
        <Card
          className={`cursor-pointer transition-all hover:border-emerald-300 ${
            statusFilter === "IN_STOCK" ? "ring-2 ring-emerald-500 border-emerald-500" : ""
          }`}
          onClick={() => setStatusFilter("IN_STOCK")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Còn hàng</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.inStockCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Sắp hết hàng */}
        <Card
          className={`cursor-pointer transition-all hover:border-amber-300 ${
            statusFilter === "LOW_STOCK" ? "ring-2 ring-amber-500 border-amber-500" : ""
          }`}
          onClick={() => setStatusFilter("LOW_STOCK")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Sắp hết hàng (≤{lowStockThreshold})</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{stats.lowStockCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        {/* Hết hàng */}
        <Card
          className={`cursor-pointer transition-all hover:border-red-300 ${
            statusFilter === "OUT_OF_STOCK" ? "ring-2 ring-red-500 border-red-500" : ""
          }`}
          onClick={() => setStatusFilter("OUT_OF_STOCK")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Hết hàng (0)</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{stats.outOfStockCount}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <XCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {actionError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center justify-between">
          <span>{actionError}</span>
          <Button variant="ghost" size="sm" onClick={() => setActionError(null)}>
            Đóng
          </Button>
        </div>
      )}

      {/* 2. Toolbar & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên sản phẩm, biến thể, danh mục..."
            className="pl-9 bg-slate-50 border-slate-200 focus:bg-white"
          />
        </div>

        {/* Filter chips & sort */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center rounded-lg border border-slate-200 p-1 bg-slate-50">
            <button
              onClick={() => setStatusFilter("ALL")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === "ALL"
                  ? "bg-white text-primary shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setStatusFilter("LOW_STOCK")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === "LOW_STOCK"
                  ? "bg-white text-amber-600 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sắp hết
            </button>
            <button
              onClick={() => setStatusFilter("OUT_OF_STOCK")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === "OUT_OF_STOCK"
                  ? "bg-white text-red-600 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Hết hàng
            </button>
          </div>

          {/* Sắp xếp */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "stock_asc" | "stock_desc" | "name_asc")}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="stock_asc">Tồn kho: Tăng dần</option>
            <option value="stock_desc">Tồn kho: Giảm dần</option>
            <option value="name_asc">Tên sản phẩm: A-Z</option>
          </select>
        </div>
      </div>

      {/* 3. Main Content: Desktop Table & Mobile Cards */}
      {filteredItems.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Không tìm thấy sản phẩm</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Vui lòng kiểm tra lại từ khóa tìm kiếm hoặc điều chỉnh lại bộ lọc trạng thái tồn kho.
          </p>
          {(searchQuery || statusFilter !== "ALL") && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("ALL");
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
                  <th className="py-3 px-4 w-16">Ảnh</th>
                  <th className="py-3 px-4">Sản phẩm & Biến thể</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4 text-right">Giá bán</th>
                  <th className="py-3 px-4 text-center w-64">Tồn kho hiện tại</th>
                  <th className="py-3 px-4 text-center">Trạng thái</th>
                  <th className="py-3 px-4 text-center w-28">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const currentEditQty = editingStock[item.variantId] ?? item.stockQty;
                  const isModified = currentEditQty !== item.stockQty;
                  const isSaving = savingVariantId === item.variantId;
                  const isSuccess = saveSuccessId === item.variantId;

                  return (
                    <tr key={item.variantId} className="hover:bg-slate-50/70 transition-colors">
                      {/* Ảnh 1:1 */}
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden relative flex items-center justify-center shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="48px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                      </td>

                      {/* Tên & Biến thể */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900 leading-tight">
                          {item.productName}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {!item.isDefault && item.optionValue ? (
                            <Badge variant="outline" className="text-xs bg-slate-50 font-normal">
                              Phân loại: {item.optionValue}
                            </Badge>
                          ) : (
                            <span className="text-xs text-slate-400">Không có biến thể</span>
                          )}
                        </div>
                      </td>

                      {/* Danh mục */}
                      <td className="py-3 px-4 text-slate-600">
                        {item.categoryName}
                      </td>

                      {/* Giá */}
                      <td className="py-3 px-4 text-right font-medium text-slate-900 tabular-nums">
                        {formatVnd(item.salePrice && item.salePrice > 0 ? item.salePrice : item.price)}
                      </td>

                      {/* Bộ chỉnh sửa số lượng inline */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Nút - */}
                          <button
                            type="button"
                            onClick={() => handleStockChange(item.variantId, -1)}
                            disabled={currentEditQty <= 0 || isSaving}
                            className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          {/* Input số */}
                          <input
                            type="number"
                            min="0"
                            value={currentEditQty}
                            onChange={(e) => handleInputChange(item.variantId, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleSaveStock(item);
                              }
                            }}
                            className="w-16 h-8 text-center font-semibold text-slate-900 rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary text-sm tabular-nums"
                          />

                          {/* Nút + */}
                          <button
                            type="button"
                            onClick={() => handleStockChange(item.variantId, 1)}
                            disabled={isSaving}
                            className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-40 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>

                          {/* Nút Lưu */}
                          <Button
                            size="sm"
                            variant={isModified ? "default" : "ghost"}
                            disabled={!isModified || isSaving}
                            onClick={() => handleSaveStock(item)}
                            className={`h-8 px-2.5 ml-1 transition-all ${
                              isSuccess ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""
                            }`}
                          >
                            {isSaving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : isSuccess ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        </div>
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3 px-4 text-center">
                        {item.stockStatus === "OUT_OF_STOCK" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                            Hết hàng
                          </span>
                        )}
                        {item.stockStatus === "LOW_STOCK" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Sắp hết · còn {item.stockQty}
                          </span>
                        )}
                        {item.stockStatus === "IN_STOCK" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Còn hàng ({item.stockQty})
                          </span>
                        )}
                      </td>

                      {/* Lịch sử */}
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenLogs(item)}
                          className="text-xs text-slate-600 hover:text-primary gap-1"
                        >
                          <History className="w-3.5 h-3.5" />
                          Lịch sử
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {filteredItems.map((item) => {
              const currentEditQty = editingStock[item.variantId] ?? item.stockQty;
              const isModified = currentEditQty !== item.stockQty;
              const isSaving = savingVariantId === item.variantId;
              const isSuccess = saveSuccessId === item.variantId;

              return (
                <Card key={item.variantId} className="border-slate-200 shadow-xs">
                  <CardContent className="p-4 space-y-3">
                    {/* Header card: Ảnh + Tên + Badge trạng thái */}
                    <div className="flex gap-3 items-start">
                      <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 overflow-hidden relative shrink-0">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-50">
                            <Package className="w-6 h-6 text-slate-300" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-900 text-sm leading-tight line-clamp-2">
                          {item.productName}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {!item.isDefault && item.optionValue ? (
                            <span className="text-xs font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                              {item.optionValue}
                            </span>
                          ) : null}
                          <span className="text-xs text-slate-500">{item.categoryName}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 mt-1 tabular-nums">
                          {formatVnd(item.salePrice && item.salePrice > 0 ? item.salePrice : item.price)}
                        </p>
                      </div>

                      <div>
                        {item.stockStatus === "OUT_OF_STOCK" && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-50 text-red-700">
                            Hết hàng
                          </span>
                        )}
                        {item.stockStatus === "LOW_STOCK" && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-700">
                            Còn {item.stockQty}
                          </span>
                        )}
                        {item.stockStatus === "IN_STOCK" && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700">
                            Còn hàng
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer card: Bộ chỉnh tồn kho & Xem log */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenLogs(item)}
                        className="h-10 px-2 text-xs text-slate-600 hover:text-primary gap-1"
                      >
                        <History className="w-4 h-4" />
                        Lịch sử
                      </Button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStockChange(item.variantId, -1)}
                          disabled={currentEditQty <= 0 || isSaving}
                          className="w-11 h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700 disabled:opacity-40"
                        >
                          <Minus className="w-4 h-4" />
                        </button>

                        <input
                          type="number"
                          min="0"
                          value={currentEditQty}
                          onChange={(e) => handleInputChange(item.variantId, e.target.value)}
                          className="w-14 h-11 text-center font-bold text-slate-900 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary text-base tabular-nums"
                        />

                        <button
                          type="button"
                          onClick={() => handleStockChange(item.variantId, 1)}
                          disabled={isSaving}
                          className="w-11 h-11 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700"
                        >
                          <Plus className="w-4 h-4" />
                        </button>

                        <Button
                          size="sm"
                          variant={isModified ? "default" : "outline"}
                          disabled={!isModified || isSaving}
                          onClick={() => handleSaveStock(item)}
                          className={`h-11 px-3 ${
                            isSuccess ? "bg-emerald-600 text-white" : ""
                          }`}
                        >
                          {isSaving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : isSuccess ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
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

      {/* 4. History Logs Dialog */}
      <Dialog
        open={!!selectedVariantForLogs}
        onOpenChange={(open) => !open && setSelectedVariantForLogs(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              Lịch sử biến động tồn kho
            </DialogTitle>
            <DialogDescription>
              {selectedVariantForLogs?.productName}
              {!selectedVariantForLogs?.isDefault && selectedVariantForLogs?.optionValue
                ? ` (${selectedVariantForLogs.optionValue})`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 max-h-96 overflow-y-auto">
            {loadingLogs ? (
              <div className="py-8 text-center text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                Đang tải lịch sử...
              </div>
            ) : logs.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                Chưa có ghi nhận biến động tồn kho nào cho mặt hàng này.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <div key={log.id} className="py-3 flex items-start justify-between text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {formatReason(log.reason)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(log.createdAt).toLocaleString("vi-VN")} · Thực hiện bởi:{" "}
                        <span className="font-medium text-slate-700">
                          {log.actorUserName || log.actorUserEmail || "Hệ thống"}
                        </span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block font-bold tabular-nums ${
                          log.changeQty > 0
                            ? "text-emerald-600"
                            : log.changeQty < 0
                            ? "text-red-600"
                            : "text-slate-600"
                        }`}
                      >
                        {log.changeQty > 0 ? `+${log.changeQty}` : log.changeQty}
                      </span>
                      <p className="text-xs text-slate-400 tabular-nums">
                        {log.beforeQty} → {log.afterQty}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
