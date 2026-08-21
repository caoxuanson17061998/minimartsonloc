"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Phone,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Package,
  X,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { OrderStatusBadge } from "./order-status-badge";
import { adminUpdateOrderStatusAction } from "@/modules/order/order.actions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { AdminOrderListItemDTO, OrderStatusCountsDTO } from "@/modules/order/types";

interface AdminOrderListProps {
  initialOrders: AdminOrderListItemDTO[];
  statusCounts: OrderStatusCountsDTO;
  currentStatus: string;
  searchQuery: string;
  total: number;
  page: number;
  pageSize?: number;
  totalPages: number;
}

export function AdminOrderList({
  initialOrders,
  statusCounts,
  currentStatus = "ALL",
  searchQuery = "",
  total,
  page,
  totalPages,
}: AdminOrderListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);

  const handleStatusTab = (status: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    params.set("page", "1");
    router.push(`/admin/don-hang?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`/admin/don-hang?${params.toString()}`);
  };

  const handleQuickConfirm = async (orderId: string) => {
    setActionError(null);
    setConfirmingOrderId(orderId);
    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction({
        orderId,
        newStatus: "CONFIRMED",
        note: "Xác nhận nhanh từ danh sách đơn hàng",
      });

      setConfirmingOrderId(null);
      if (!res.success) {
        setActionError(res.error || "Không thể xác nhận đơn hàng.");
      } else {
        router.refresh();
      }
    });
  };

  const tabs = [
    { key: "ALL", label: "Tất cả", count: statusCounts.ALL },
    { key: "PENDING", label: "Chờ xác nhận", count: statusCounts.PENDING, isPendingBadge: true },
    { key: "CONFIRMED", label: "Đã xác nhận", count: statusCounts.CONFIRMED },
    { key: "SHIPPING", label: "Đang giao", count: statusCounts.SHIPPING },
    { key: "DELIVERED", label: "Đã giao", count: statusCounts.DELIVERED },
    { key: "CANCELLED", label: "Đã hủy", count: statusCounts.CANCELLED },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Quản lý Đơn hàng
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Theo dõi, xử lý và cập nhật tiến trình giao hàng cho các đơn hàng
          </p>
        </div>
      </div>

      {actionError && (
        <Alert variant="destructive">
          <AlertCircle className="w-5 h-5" />
          <AlertDescription className="flex items-center justify-between flex-1">
            <span>{actionError}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setActionError(null)}
              className="h-6 w-6"
            >
              <X className="w-4 h-4" />
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border scrollbar-none">
        {tabs.map((tab) => {
          const isActive = (currentStatus || "ALL") === tab.key;
          return (
            <Button
              key={tab.key}
              variant={isActive ? "default" : "ghost"}
              size="sm"
              onClick={() => handleStatusTab(tab.key)}
              className="gap-2 whitespace-nowrap"
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : tab.isPendingBadge && tab.count > 0
                    ? "bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {tab.count}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Search & Tool Bar */}
      <Card className="p-3 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearch} className="flex-1 w-full flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
              <Input
                type="text"
                placeholder="Tìm theo mã đơn, SĐT hoặc tên người nhận..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-9"
              />
              {searchTerm && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSearchTerm("");
                    const params = new URLSearchParams(searchParams.toString());
                    params.delete("search");
                    router.push(`/admin/don-hang?${params.toString()}`);
                  }}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-placeholder hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              className="shrink-0"
            >
              Tìm kiếm
            </Button>
          </form>

          {searchTerm && (
            <div className="text-xs text-muted-foreground px-2">
              Đang lọc theo: <strong>&quot;{searchTerm}&quot;</strong>
            </div>
          )}
        </div>
      </Card>

      {/* Main Order Content */}
      {initialOrders.length === 0 ? (
        <Card className="p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 text-placeholder">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {searchTerm || currentStatus !== "ALL"
              ? "Không tìm thấy đơn hàng phù hợp"
              : "Chưa có đơn hàng nào"}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchTerm || currentStatus !== "ALL"
              ? "Thử thay đổi từ khóa tìm kiếm hoặc chọn tab trạng thái khác."
              : "Các đơn hàng mới của khách hàng trên website sẽ xuất hiện tại đây."}
          </p>
          {(searchTerm || currentStatus !== "ALL") && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                router.push("/admin/don-hang");
              }}
              className="mt-4"
            >
              Xóa bộ lọc
            </Button>
          )}
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden lg:block overflow-hidden shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Thanh toán</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className="group"
                  >
                    {/* Mã đơn */}
                    <TableCell className="font-semibold text-primary">
                      <Link
                        href={`/admin/don-hang/${order.id}`}
                        className="hover:underline"
                      >
                        {order.code}
                      </Link>
                    </TableCell>

                    {/* Thời gian */}
                    <TableCell className="text-muted-foreground whitespace-nowrap text-xs">
                      {formatDateTime(order.createdAt)}
                    </TableCell>

                    {/* Khách hàng */}
                    <TableCell>
                      <div className="font-medium text-foreground">
                        {order.recipientName}
                      </div>
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-0.5"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{order.phone}</span>
                      </a>
                    </TableCell>

                    {/* Sản phẩm tóm tắt */}
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-muted border border-border overflow-hidden shrink-0 relative">
                          {order.firstItemImageUrl ? (
                            <Image
                              src={order.firstItemImageUrl}
                              alt={order.firstItemName}
                              fill
                              className="object-contain p-0.5"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-placeholder">
                              <Package className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="max-w-[200px] truncate">
                          <span className="font-medium text-foreground text-xs block truncate">
                            {order.firstItemName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {order.itemCount > 1
                              ? `+ ${order.itemCount - 1} sản phẩm khác`
                              : "x1 sản phẩm"}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Tổng tiền */}
                    <TableCell className="font-bold text-foreground tabular-nums whitespace-nowrap">
                      {formatCurrency(order.total)}
                    </TableCell>

                    {/* Thanh toán */}
                    <TableCell className="text-xs whitespace-nowrap">
                      {order.paymentMethod === "SEPAY" ? (
                        order.paymentStatus === "PAID" ? (
                          <Badge variant="success" className="gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>SePay (Đã thanh toán)</span>
                          </Badge>
                        ) : (
                          <Badge variant="warning" className="gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>SePay (Chưa thanh toán)</span>
                          </Badge>
                        )
                      ) : (
                        <span className="text-muted-foreground font-medium">
                          COD (Khi nhận hàng)
                        </span>
                      )}
                    </TableCell>

                    {/* Trạng thái đơn */}
                    <TableCell className="whitespace-nowrap">
                      <OrderStatusBadge status={order.status} />
                    </TableCell>

                    {/* Thao tác */}
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === "PENDING" && (
                          <Button
                            size="sm"
                            onClick={() => handleQuickConfirm(order.id)}
                            disabled={isPending && confirmingOrderId === order.id}
                            className="shadow-xs text-xs font-semibold h-8"
                          >
                            {isPending && confirmingOrderId === order.id
                              ? "Đang xử lý..."
                              : "Xác nhận"}
                          </Button>
                        )}
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary-surface"
                          title="Xem chi tiết"
                        >
                          <Link href={`/admin/don-hang/${order.id}`}>
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {initialOrders.map((order) => (
              <Card
                key={order.id}
                className="p-4 space-y-3 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <div>
                    <Link
                      href={`/admin/don-hang/${order.id}`}
                      className="font-bold text-primary text-base hover:underline"
                    >
                      {order.code}
                    </Link>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-muted border border-border overflow-hidden shrink-0 relative">
                    {order.firstItemImageUrl ? (
                      <Image
                        src={order.firstItemImageUrl}
                        alt={order.firstItemName}
                        fill
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-placeholder">
                        <Package className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">
                      {order.firstItemName}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {order.itemCount} sản phẩm · {order.recipientName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-xs text-muted-foreground block">Tổng tiền:</span>
                    <span className="text-base font-bold text-foreground tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      asChild
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      title="Gọi điện"
                    >
                      <a href={`tel:${order.phone}`}>
                        <Phone className="w-4 h-4 text-primary" />
                      </a>
                    </Button>
                    {order.status === "PENDING" && (
                      <Button
                        size="sm"
                        onClick={() => handleQuickConfirm(order.id)}
                        disabled={isPending && confirmingOrderId === order.id}
                        className="text-xs font-semibold shadow-xs"
                      >
                        {isPending && confirmingOrderId === order.id ? "..." : "Xác nhận"}
                      </Button>
                    )}
                    <Button
                      asChild
                      variant="secondary"
                      size="sm"
                    >
                      <Link href={`/admin/don-hang/${order.id}`}>
                        Chi tiết
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Hiển thị trang <strong>{page}</strong> / <strong>{totalPages}</strong> (tổng {total} đơn hàng)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page - 1));
                    router.push(`/admin/don-hang?${params.toString()}`);
                  }}
                  disabled={page <= 1}
                >
                  Trang trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page + 1));
                    router.push(`/admin/don-hang?${params.toString()}`);
                  }}
                  disabled={page >= totalPages}
                >
                  Trang sau
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

