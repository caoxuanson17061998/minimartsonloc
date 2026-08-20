"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  MapPin,
  ShoppingBag,
  CheckCircle2,
  DollarSign,
  Package,
  Eye,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { OrderStatusBadge } from "./order-status-badge";
import type { CustomerDetailDTO } from "@/modules/customer/types";

interface CustomerDetailViewProps {
  customer: CustomerDetailDTO;
}

export function CustomerDetailView({ customer }: CustomerDetailViewProps) {
  const initials = customer.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(-2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Back Navigation */}
      <div>
        <Link
          href="/admin/khach-hang"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Danh sách khách hàng</span>
        </Link>
      </div>

      {/* Customer Header Info */}
      <div className="bg-card p-6 rounded-2xl border border-border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary-surface text-primary border border-primary/20 flex items-center justify-center font-bold text-lg shrink-0">
            {initials || "KH"}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {customer.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-1">
              <a
                href={`tel:${customer.phoneNormalized}`}
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{customer.phoneNormalized}</span>
              </a>
              {customer.lastAddress && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{customer.lastAddress}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground sm:text-right">
          Khách hàng từ: <strong>{formatDateTime(customer.createdAt)}</strong>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-1">
          <div className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-success" />
            <span>Tổng chi tiêu tích lũy</span>
          </div>
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {formatCurrency(customer.totalSpent)}
          </div>
          <p className="text-[11px] text-muted-foreground">
            * Chỉ tính các đơn hàng đã giao thành công
          </p>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-1">
          <div className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span>Đơn giao thành công</span>
          </div>
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {customer.deliveredOrderCount} đơn
          </div>
          <p className="text-[11px] text-muted-foreground">
            Trên tổng số {customer.totalOrderCount} đơn đã tạo
          </p>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-1">
          <div className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#7C3AED]" />
            <span>Tổng số đơn đã đặt</span>
          </div>
          <div className="text-2xl font-bold text-foreground tabular-nums">
            {customer.totalOrderCount} đơn
          </div>
          <p className="text-[11px] text-muted-foreground">
            Bao gồm cả đơn đang xử lý và đã hủy
          </p>
        </div>
      </div>

      {/* Orders History Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs space-y-4 p-6">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          <span>Lịch sử đơn hàng ({customer.orders.length})</span>
        </h2>

        {customer.orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Khách hàng chưa có đơn hàng nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">Mã đơn</th>
                  <th className="py-3 px-3">Thời gian</th>
                  <th className="py-3 px-3">Sản phẩm</th>
                  <th className="py-3 px-3">Tổng tiền</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border">
                {customer.orders.map((order) => {
                  const firstItem = order.items[0];
                  return (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-3 font-semibold text-primary">
                        <Link
                          href={`/admin/don-hang/${order.id}`}
                          className="hover:underline"
                        >
                          {order.code}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-3 text-xs">
                        <span className="font-medium text-foreground block truncate max-w-[200px]">
                          {firstItem ? firstItem.productName : "Sản phẩm"}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {order.items.length > 1
                            ? `+ ${order.items.length - 1} sản phẩm khác`
                            : `x${firstItem?.quantity || 1}`}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-foreground tabular-nums whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/don-hang/${order.id}`}
                          className="px-3 py-1.5 bg-muted hover:bg-primary-surface hover:text-primary text-foreground text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Xem đơn</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
