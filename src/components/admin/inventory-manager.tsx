"use client";

import { useState, useEffect } from "react";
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
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatVnd } from "@/shared/format";
import { updateStockAction, getInventoryLogsAction } from "@/modules/inventory/inventory.actions";
import { Pagination } from "@/components/ui/pagination";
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

const PAGE_SIZE = 15;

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
  const [page, setPage] = useState(1);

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

  // Reset page khi thay đổi bộ lọc
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, sortBy]);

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

  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE) || 1;
  const displayedItems = filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
        <Alert variant="destructive">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{actionError}</span>
            <Button variant="ghost" size="sm" onClick={() => setActionError(null)}>
              Đóng
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* 2. Toolbar & Filters */}
      <Card className="p-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên sản phẩm, biến thể, danh mục..."
              className="pl-9"
            />
          </div>

          {/* Filter chips & sort */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center rounded-lg border border-border p-1 bg-muted/40">
              <Button
                variant={statusFilter === "ALL" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setStatusFilter("ALL")}
                className="h-7 px-3 text-xs"
              >
                Tất cả
              </Button>
              <Button
                variant={statusFilter === "LOW_STOCK" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setStatusFilter("LOW_STOCK")}
                className="h-7 px-3 text-xs text-warning"
              >
                Sắp hết
              </Button>
              <Button
                variant={statusFilter === "OUT_OF_STOCK" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setStatusFilter("OUT_OF_STOCK")}
                className="h-7 px-3 text-xs text-destructive"
              >
                Hết hàng
              </Button>
            </div>

            {/* Sắp xếp */}
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "stock_asc" | "stock_desc" | "name_asc")}
              className="w-auto text-xs"
            >
              <option value="stock_asc">Tồn kho: Tăng dần</option>
              <option value="stock_desc">Tồn kho: Giảm dần</option>
              <option value="name_asc">Tên sản phẩm: A-Z</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* 3. Main Content: Desktop Table & Mobile Cards */}
      {filteredItems.length === 0 ? (
        /* Empty State */
        <Card className="p-12 text-center shadow-xs">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-foreground">Không tìm thấy sản phẩm</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-6">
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
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden md:block shadow-xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Ảnh</TableHead>
                  <TableHead>Sản phẩm & Biến thể</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead className="text-right">Giá bán</TableHead>
                  <TableHead className="text-center w-64">Tồn kho hiện tại</TableHead>
                  <TableHead className="text-center">Trạng thái</TableHead>
                  <TableHead className="text-center w-28">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedItems.map((item) => {
                  const currentEditQty = editingStock[item.variantId] ?? item.stockQty;
                  const isModified = currentEditQty !== item.stockQty;
                  const isSaving = savingVariantId === item.variantId;
                  const isSuccess = saveSuccessId === item.variantId;

                  return (
                    <TableRow key={item.variantId}>
                      {/* Ảnh 1:1 */}
                      <TableCell>
                        <div className="w-12 h-12 rounded-lg bg-background border border-border overflow-hidden relative flex items-center justify-center shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="48px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-placeholder" />
                          )}
                        </div>
                      </TableCell>

                      {/* Tên & Biến thể */}
                      <TableCell>
                        <p className="font-semibold text-foreground leading-tight">
                          {item.productName}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {!item.isDefault && item.optionValue ? (
                            <Badge variant="outline" className="text-xs font-normal">
                              Phân loại: {item.optionValue}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Không có biến thể</span>
                          )}
                        </div>
                      </TableCell>

                      {/* Danh mục */}
                      <TableCell className="text-muted-foreground">
                        {item.categoryName}
                      </TableCell>

                      {/* Giá */}
                      <TableCell className="text-right font-medium text-foreground tabular-nums">
                        {formatVnd(item.salePrice && item.salePrice > 0 ? item.salePrice : item.price)}
                      </TableCell>

                      {/* Bộ chỉnh sửa số lượng inline */}
                      <TableCell>
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Nút - */}
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleStockChange(item.variantId, -1)}
                            disabled={currentEditQty <= 0 || isSaving}
                            className="w-8 h-8"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </Button>

                          {/* Input số */}
                          <Input
                            type="number"
                            min="0"
                            value={currentEditQty}
                            onChange={(e) => handleInputChange(item.variantId, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleSaveStock(item);
                              }
                            }}
                            className="w-16 h-8 text-center font-semibold text-sm tabular-nums"
                          />

                          {/* Nút + */}
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleStockChange(item.variantId, 1)}
                            disabled={isSaving}
                            className="w-8 h-8"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </Button>

                          {/* Nút Lưu */}
                          <Button
                            size="sm"
                            variant={isModified ? "default" : "ghost"}
                            disabled={!isModified || isSaving}
                            onClick={() => handleSaveStock(item)}
                            className={`h-8 px-2.5 ml-1 ${
                              isSuccess ? "bg-success text-success-foreground hover:bg-success" : ""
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
                      </TableCell>

                      {/* Trạng thái */}
                      <TableCell className="text-center">
                        {item.stockStatus === "OUT_OF_STOCK" && (
                          <Badge variant="out-of-stock">
                            Hết hàng
                          </Badge>
                        )}
                        {item.stockStatus === "LOW_STOCK" && (
                          <Badge variant="low-stock">
                            Sắp hết · còn {item.stockQty}
                          </Badge>
                        )}
                        {item.stockStatus === "IN_STOCK" && (
                          <Badge variant="in-stock">
                            Còn hàng ({item.stockQty})
                          </Badge>
                        )}
                      </TableCell>

                      {/* Lịch sử */}
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenLogs(item)}
                          className="text-xs text-muted-foreground hover:text-primary gap-1"
                        >
                          <History className="w-3.5 h-3.5" />
                          Lịch sử
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {displayedItems.map((item) => {
              const currentEditQty = editingStock[item.variantId] ?? item.stockQty;
              const isModified = currentEditQty !== item.stockQty;
              const isSaving = savingVariantId === item.variantId;
              const isSuccess = saveSuccessId === item.variantId;

              return (
                <Card key={item.variantId} className="shadow-xs">
                  <CardContent className="p-4 space-y-3">
                    {/* Header card: Ảnh + Tên + Badge trạng thái */}
                    <div className="flex gap-3 items-start">
                      <div className="w-14 h-14 rounded-lg bg-background border border-border overflow-hidden relative shrink-0">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="56px"
                            className="object-contain p-1"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted/40">
                            <Package className="w-6 h-6 text-placeholder" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-foreground text-sm leading-tight line-clamp-2">
                          {item.productName}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {!item.isDefault && item.optionValue ? (
                            <Badge variant="outline" className="text-xs font-normal">
                              {item.optionValue}
                            </Badge>
                          ) : null}
                          <span className="text-xs text-muted-foreground">{item.categoryName}</span>
                        </div>
                        <p className="text-sm font-bold text-foreground mt-1 tabular-nums">
                          {formatVnd(item.salePrice && item.salePrice > 0 ? item.salePrice : item.price)}
                        </p>
                      </div>

                      <div>
                        {item.stockStatus === "OUT_OF_STOCK" && (
                          <Badge variant="out-of-stock">
                            Hết hàng
                          </Badge>
                        )}
                        {item.stockStatus === "LOW_STOCK" && (
                          <Badge variant="low-stock">
                            Còn {item.stockQty}
                          </Badge>
                        )}
                        {item.stockStatus === "IN_STOCK" && (
                          <Badge variant="in-stock">
                            Còn hàng
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Footer card: Bộ chỉnh tồn kho & Xem log */}
                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenLogs(item)}
                        className="h-10 px-2 text-xs text-muted-foreground hover:text-primary gap-1"
                      >
                        <History className="w-4 h-4" />
                        Lịch sử
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => handleStockChange(item.variantId, -1)}
                          disabled={currentEditQty <= 0 || isSaving}
                          className="w-10 h-10"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>

                        <Input
                          type="number"
                          min="0"
                          value={currentEditQty}
                          onChange={(e) => handleInputChange(item.variantId, e.target.value)}
                          className="w-14 h-10 text-center font-bold text-base tabular-nums"
                        />

                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => handleStockChange(item.variantId, 1)}
                          disabled={isSaving}
                          className="w-10 h-10"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant={isModified ? "default" : "outline"}
                          disabled={!isModified || isSaving}
                          onClick={() => handleSaveStock(item)}
                          className={`h-10 px-3 ${
                            isSuccess ? "bg-success text-success-foreground hover:bg-success" : ""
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

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filteredItems.length}
            pageSize={PAGE_SIZE}
            itemLabel="mặt hàng"
            onPageChange={setPage}
          />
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
