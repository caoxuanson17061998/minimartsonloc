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
        <div className="p-4 rounded-xl bg-destructive-surface text-destructive border border-destructive/20 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="p-1 hover:bg-destructive/10 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border scrollbar-none">
        {tabs.map((tab) => {
          const isActive = (currentStatus || "ALL") === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleStatusTab(tab.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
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
            </button>
          );
        })}
      </div>

      {/* Search & Tool Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-3 rounded-2xl border border-border">
        <form onSubmit={handleSearch} className="flex-1 w-full flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
            <input
              type="text"
              placeholder="Tìm theo mã đơn, SĐT hoặc tên người nhận..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  const params = new URLSearchParams(searchParams.toString());
                  params.delete("search");
                  router.push(`/admin/don-hang?${params.toString()}`);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-placeholder hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary-hover transition-colors shrink-0"
          >
            Tìm kiếm
          </button>
        </form>

        {searchTerm && (
          <div className="text-xs text-muted-foreground px-2">
            Đang lọc theo: <strong>&quot;{searchTerm}&quot;</strong>
          </div>
        )}
      </div>

      {/* Main Order Content */}
      {initialOrders.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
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
            <button
              onClick={() => {
                setSearchTerm("");
                router.push("/admin/don-hang");
              }}
              className="mt-4 px-4 py-2 bg-muted text-foreground hover:bg-muted/80 rounded-xl text-sm font-semibold transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Mã đơn</th>
                    <th className="py-3.5 px-4">Thời gian</th>
                    <th className="py-3.5 px-4">Khách hàng</th>
                    <th className="py-3.5 px-4">Sản phẩm</th>
                    <th className="py-3.5 px-4">Tổng tiền</th>
                    <th className="py-3.5 px-4">Thanh toán</th>
                    <th className="py-3.5 px-4">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {initialOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      {/* Mã đơn */}
                      <td className="py-4 px-4 font-semibold text-primary">
                        <Link
                          href={`/admin/don-hang/${order.id}`}
                          className="hover:underline"
                        >
                          {order.code}
                        </Link>
                      </td>

                      {/* Thời gian */}
                      <td className="py-4 px-4 text-muted-foreground whitespace-nowrap text-xs">
                        {formatDateTime(order.createdAt)}
                      </td>

                      {/* Khách hàng */}
                      <td className="py-4 px-4">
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
                      </td>

                      {/* Sản phẩm tóm tắt */}
                      <td className="py-4 px-4">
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
                      </td>

                      {/* Tổng tiền */}
                      <td className="py-4 px-4 font-bold text-foreground tabular-nums whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>

                      {/* Thanh toán */}
                      <td className="py-4 px-4 text-xs whitespace-nowrap">
                        {order.paymentMethod === "SEPAY" ? (
                          order.paymentStatus === "PAID" ? (
                            <span className="inline-flex items-center gap-1 text-success font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>SePay (Đã thanh toán)</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-warning font-medium">
                              <Clock className="w-3.5 h-3.5" />
                              <span>SePay (Chưa thanh toán)</span>
                            </span>
                          )
                        ) : (
                          <span className="text-muted-foreground font-medium">
                            COD (Khi nhận hàng)
                          </span>
                        )}
                      </td>

                      {/* Trạng thái đơn */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <OrderStatusBadge status={order.status} />
                      </td>

                      {/* Thao tác */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {order.status === "PENDING" && (
                            <button
                              onClick={() => handleQuickConfirm(order.id)}
                              disabled={isPending && confirmingOrderId === order.id}
                              className="px-3 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-colors shadow-xs"
                            >
                              {isPending && confirmingOrderId === order.id
                                ? "Đang xử lý..."
                                : "Xác nhận"}
                            </button>
                          )}
                          <Link
                            href={`/admin/don-hang/${order.id}`}
                            className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary-surface rounded-lg transition-colors inline-flex items-center justify-center"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {initialOrders.map((order) => (
              <div
                key={order.id}
                className="bg-card p-4 rounded-2xl border border-border space-y-3 shadow-xs"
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
                    <a
                      href={`tel:${order.phone}`}
                      className="w-9 h-9 rounded-xl bg-muted hover:bg-muted/80 text-foreground flex items-center justify-center"
                      title="Gọi điện"
                    >
                      <Phone className="w-4 h-4 text-primary" />
                    </a>
                    {order.status === "PENDING" && (
                      <button
                        onClick={() => handleQuickConfirm(order.id)}
                        disabled={isPending && confirmingOrderId === order.id}
                        className="px-3 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-xl hover:bg-primary-hover disabled:opacity-50 transition-colors shadow-xs"
                      >
                        {isPending && confirmingOrderId === order.id ? "..." : "Xác nhận"}
                      </button>
                    )}
                    <Link
                      href={`/admin/don-hang/${order.id}`}
                      className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold rounded-xl transition-colors"
                    >
                      Chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Hiển thị trang <strong>{page}</strong> / <strong>{totalPages}</strong> (tổng {total} đơn hàng)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page - 1));
                    router.push(`/admin/don-hang?${params.toString()}`);
                  }}
                  disabled={page <= 1}
                  className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-medium hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Trang trước
                </button>
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page + 1));
                    router.push(`/admin/don-hang?${params.toString()}`);
                  }}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-medium hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
