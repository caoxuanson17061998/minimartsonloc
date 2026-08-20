"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  MapPin,
  FileText,
  User,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  AlertTriangle,
  XCircle,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { OrderStatusBadge } from "./order-status-badge";
import { adminUpdateOrderStatusAction } from "@/modules/order/order.actions";
import type { OrderWithDetails } from "@/modules/order/types";

interface OrderDetailViewProps {
  order: OrderWithDetails;
}

export function OrderDetailView({ order }: OrderDetailViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Modal hủy đơn
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const handleCopyCode = () => {
    navigator.clipboard.writeText(order.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTransition = (newStatus: "CONFIRMED" | "SHIPPING" | "DELIVERED") => {
    setErrorMessage(null);
    setSuccessMessage(null);

    let note = "";
    if (newStatus === "CONFIRMED") note = "Chủ cửa hàng xác nhận đơn hàng";
    else if (newStatus === "SHIPPING") note = "Bắt đầu giao hàng cho khách";
    else if (newStatus === "DELIVERED") note = "Giao hàng thành công";

    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction({
        orderId: order.id,
        newStatus,
        note,
      });

      if (!res.success) {
        setErrorMessage(res.error || "Không thể cập nhật trạng thái đơn.");
      } else {
        setSuccessMessage(`Đã cập nhật trạng thái đơn sang "${newStatus}".`);
        router.refresh();
      }
    });
  };

  const handleCancelOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      setErrorMessage("Vui lòng nhập lý do hủy đơn hàng.");
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    startTransition(async () => {
      const res = await adminUpdateOrderStatusAction({
        orderId: order.id,
        newStatus: "CANCELLED",
        cancelReason: cancelReason.trim(),
      });

      if (!res.success) {
        setErrorMessage(res.error || "Không thể hủy đơn hàng.");
      } else {
        setIsCancelModalOpen(false);
        setSuccessMessage("Đã hủy đơn hàng thành công.");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Navigation & Header */}
      <div className="space-y-4">
        <Link
          href="/admin/don-hang"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Danh sách đơn hàng</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Đơn hàng #{order.code}
              </h1>
              <button
                onClick={handleCopyCode}
                className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary-surface rounded-lg transition-colors"
                title="Sao chép mã đơn"
              >
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Đặt ngày {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                order.paymentMethod === "SEPAY"
                  ? order.paymentStatus === "PAID"
                    ? "bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0]"
                    : "bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]"
                  : "bg-muted text-muted-foreground border border-border"
              }`}
            >
              {order.paymentMethod === "SEPAY"
                ? order.paymentStatus === "PAID"
                  ? "SePay: Đã thanh toán"
                  : "SePay: Chưa thanh toán"
                : "Thanh toán khi nhận hàng (COD)"}
            </span>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-destructive-surface text-destructive border border-destructive/20 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 hover:bg-destructive/10 rounded-lg"
          >
            ✕
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-success-surface text-success border border-success/20 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="p-1 hover:bg-success/10 rounded-lg"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Items, Pricing, Audit Timeline) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Snapshot Items Card */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <span>Sản phẩm đã mua ({order.items.length})</span>
            </h2>

            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-muted border border-border overflow-hidden shrink-0 relative">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-placeholder">
                        <Package className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">
                      {item.productName}
                    </h3>
                    {item.variantLabel && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Phân loại: <strong>{item.variantLabel}</strong>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-sm text-foreground tabular-nums">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Breakdown Card */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-foreground">Tóm tắt thanh toán</h2>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Tạm tính tiền hàng:</span>
                <span className="tabular-nums font-medium text-foreground">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span>Phí vận chuyển:</span>
                <span className="tabular-nums font-medium text-foreground">
                  {order.shippingFee === 0 ? "Miễn phí" : formatCurrency(order.shippingFee)}
                </span>
              </div>

              {order.discountAmount > 0 && (
                <div className="flex items-center justify-between text-accent font-medium">
                  <span>Giảm giá {order.couponCode ? `(Mã: ${order.couponCode})` : ""}:</span>
                  <span className="tabular-nums">-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}

              <div className="pt-3 border-t border-border flex items-center justify-between">
                <span className="text-base font-bold text-foreground">Tổng thanh toán:</span>
                <span className="text-xl font-bold text-primary tabular-nums">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Audit Timeline Card */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <span>Lịch sử xử lý đơn hàng</span>
            </h2>

            {order.statusHistories.length === 0 ? (
              <p className="text-xs text-muted-foreground">Chưa có lịch sử trạng thái.</p>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                {order.statusHistories.map((h) => (
                  <div key={h.id} className="relative group">
                    <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-primary border-2 border-card" />
                    <div className="text-xs text-muted-foreground">
                      {formatDateTime(h.createdAt)}
                    </div>
                    <div className="font-semibold text-sm text-foreground mt-0.5 flex items-center gap-2">
                      <OrderStatusBadge status={h.toStatus} />
                      <span className="text-xs text-muted-foreground">
                        bởi{" "}
                        <strong className="text-foreground">
                          {h.actorUser?.name || h.actorType}
                        </strong>
                      </span>
                    </div>
                    {h.note && (
                      <div className="text-xs text-muted-foreground mt-1 bg-muted/50 p-2.5 rounded-xl">
                        {h.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Actions, Customer Info) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Order Actions Card (State Machine) */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-foreground">Xử lý đơn hàng</h2>

            {order.status === "PENDING" && (
              <div className="space-y-3">
                <button
                  onClick={() => handleTransition("CONFIRMED")}
                  disabled={isPending}
                  className="w-full py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Xác nhận đơn hàng</span>
                </button>
                <p className="text-[11px] text-muted-foreground text-center">
                  Hệ thống sẽ tự động kiểm tra và trừ tồn kho các sản phẩm trong đơn.
                </p>

                <button
                  onClick={() => setIsCancelModalOpen(true)}
                  disabled={isPending}
                  className="w-full py-2.5 px-4 bg-card border border-destructive/30 text-destructive font-semibold rounded-xl hover:bg-destructive-surface disabled:opacity-50 transition-colors text-sm"
                >
                  Hủy đơn hàng
                </button>
              </div>
            )}

            {order.status === "CONFIRMED" && (
              <div className="space-y-3">
                <button
                  onClick={() => handleTransition("SHIPPING")}
                  disabled={isPending}
                  className="w-full py-3 px-4 bg-[#7C3AED] text-white font-semibold rounded-xl hover:bg-[#6D28D9] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <Truck className="w-5 h-5" />
                  <span>Bắt đầu giao hàng</span>
                </button>

                <button
                  onClick={() => setIsCancelModalOpen(true)}
                  disabled={isPending}
                  className="w-full py-2.5 px-4 bg-card border border-destructive/30 text-destructive font-semibold rounded-xl hover:bg-destructive-surface disabled:opacity-50 transition-colors text-sm"
                >
                  Hủy đơn hàng (Hoàn tồn kho)
                </button>
              </div>
            )}

            {order.status === "SHIPPING" && (
              <div className="space-y-3">
                <button
                  onClick={() => handleTransition("DELIVERED")}
                  disabled={isPending}
                  className="w-full py-3 px-4 bg-success text-white font-semibold rounded-xl hover:bg-success/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Xác nhận đã giao thành công</span>
                </button>

                <button
                  onClick={() => setIsCancelModalOpen(true)}
                  disabled={isPending}
                  className="w-full py-2.5 px-4 bg-card border border-destructive/30 text-destructive font-semibold rounded-xl hover:bg-destructive-surface disabled:opacity-50 transition-colors text-sm"
                >
                  Hủy đơn hàng (Hoàn tồn kho)
                </button>
              </div>
            )}

            {order.status === "DELIVERED" && (
              <div className="p-4 bg-success-surface border border-success/20 rounded-xl text-center space-y-1">
                <div className="text-success font-semibold text-sm flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Đơn hàng đã hoàn tất</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Đơn hàng đã được giao và ghi nhận vào doanh thu.
                </p>
              </div>
            )}

            {order.status === "CANCELLED" && (
              <div className="p-4 bg-muted/60 border border-border rounded-xl space-y-2">
                <div className="text-foreground font-semibold text-sm flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-destructive" />
                  <span>Đơn hàng đã bị hủy</span>
                </div>
                {order.cancelReason && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Lý do hủy:</strong> {order.cancelReason}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Customer Info Card */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <span>Khách hàng & Giao nhận</span>
            </h2>

            <div className="space-y-3.5 text-sm">
              <div>
                <span className="text-xs text-muted-foreground block">Người nhận:</span>
                <span className="font-semibold text-foreground">{order.recipientName}</span>
              </div>

              <div>
                <span className="text-xs text-muted-foreground block">Số điện thoại:</span>
                <a
                  href={`tel:${order.phone}`}
                  className="inline-flex items-center gap-2 font-semibold text-primary hover:underline mt-0.5"
                >
                  <Phone className="w-4 h-4" />
                  <span>{order.phone}</span>
                </a>
              </div>

              <div>
                <span className="text-xs text-muted-foreground block">Địa chỉ giao hàng:</span>
                <div className="flex items-start gap-2 mt-0.5 text-foreground">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{order.address}</span>
                </div>
              </div>

              {order.note && (
                <div>
                  <span className="text-xs text-muted-foreground block">Ghi chú từ khách:</span>
                  <div className="flex items-start gap-2 mt-0.5 text-foreground bg-muted/40 p-2.5 rounded-xl text-xs">
                    <FileText className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    <span>{order.note}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Dialog */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-card rounded-2xl border border-border max-w-md w-full p-6 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <span>Hủy đơn hàng #{order.code}</span>
              </h3>
              <button
                onClick={() => setIsCancelModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground rounded-lg"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              {order.status === "CONFIRMED" || order.status === "SHIPPING"
                ? "Đơn hàng đã được xác nhận. Khi hủy, hệ thống sẽ tự động hoàn trả số lượng sản phẩm vào kho."
                : "Vui lòng nhập lý do hủy đơn hàng để lưu vào lịch sử."}
            </p>

            <form onSubmit={handleCancelOrder} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-foreground block mb-1">
                  Lý do hủy đơn <span className="text-destructive">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ví dụ: Khách gọi báo hủy, hết hàng nhà cung cấp..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-3 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(false)}
                  className="px-4 py-2 bg-muted text-foreground text-sm font-medium rounded-xl hover:bg-muted/80 transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 bg-destructive text-destructive-foreground text-sm font-semibold rounded-xl hover:bg-destructive/90 disabled:opacity-50 transition-colors"
                >
                  {isPending ? "Đang xử lý..." : "Xác nhận hủy đơn"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
