"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import {
  Search,
  Phone,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  HelpCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { trackGuestOrderAction, cancelGuestOrderAction } from "@/modules/order/order.actions";
import type { OrderWithDetails } from "@/modules/order/types";

interface OrderTrackingViewProps {
  initialOrder?: OrderWithDetails | null;
  storePhone?: string;
}

export function OrderTrackingView({
  initialOrder = null,
  storePhone = "0912345678",
}: OrderTrackingViewProps) {
  const [orderCode, setOrderCode] = useState(initialOrder?.code || "");
  const [phone, setPhone] = useState(initialOrder?.phone || "");
  const [order, setOrder] = useState<OrderWithDetails | null>(initialOrder);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

  // Modal hủy đơn
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCode.trim() || !phone.trim()) {
      setErrorMsg("Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại.");
      return;
    }

    setErrorMsg(null);
    setCancelSuccessMsg(null);

    startTransition(async () => {
      const res = await trackGuestOrderAction({
        orderCode: orderCode.trim(),
        phone: phone.trim(),
      });

      if (!res.success || !res.data) {
        setErrorMsg(res.error || "Không tìm thấy đơn hàng phù hợp.");
        setOrder(null);
      } else {
        setOrder(res.data);
      }
    });
  };

  const handleCancelGuestOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      setErrorMsg("Vui lòng nhập lý do hủy đơn hàng.");
      return;
    }

    if (!order) return;

    setErrorMsg(null);
    startTransition(async () => {
      const res = await cancelGuestOrderAction({
        orderCode: order.code,
        phone: order.phone,
        reason: cancelReason.trim(),
      });

      if (!res.success || !res.data) {
        setErrorMsg(res.error || "Không thể hủy đơn hàng.");
      } else {
        setOrder(res.data);
        setIsCancelModalOpen(false);
        setCancelSuccessMsg("Đơn hàng của bạn đã được hủy thành công.");
      }
    });
  };

  // Tính toán bước Stepper
  const getStepStatus = (step: "PENDING" | "CONFIRMED" | "SHIPPING" | "DELIVERED") => {
    if (!order) return "upcoming";
    if (order.status === "CANCELLED") return "cancelled";

    const orderStatusOrder = ["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED"];
    const currentIndex = orderStatusOrder.indexOf(order.status);
    const stepIndex = orderStatusOrder.indexOf(step);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "upcoming";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Title */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Tra cứu đơn hàng
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Nhập mã đơn hàng và số điện thoại nhận hàng để kiểm tra tiến trình giao nhận
        </p>
      </div>

      {/* Search Box */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-xs">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Mã đơn hàng <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: SL260820-001"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Số điện thoại đặt hàng <span className="text-destructive">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="VD: 0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
              />
            </div>
          </div>

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-xs text-sm"
            >
              <Search className="w-4 h-4" />
              <span>{isPending ? "Đang tra cứu..." : "Tra cứu đơn hàng"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-destructive-surface text-destructive border border-destructive/20 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {cancelSuccessMsg && (
        <div className="p-4 rounded-xl bg-success-surface text-success border border-success/20 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{cancelSuccessMsg}</span>
        </div>
      )}

      {/* Search Result */}
      {order && (
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs space-y-6 p-6">
          {/* Result Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Mã đơn:</span>
                <span className="font-bold text-lg text-foreground">{order.code}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Đặt ngày {formatDateTime(order.createdAt)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
            </div>
          </div>

          {/* Stepper (4 bước) */}
          {order.status !== "CANCELLED" ? (
            <div className="py-2">
              <div className="grid grid-cols-4 gap-2 relative">
                {/* Step 1: Chờ xác nhận */}
                <div className="text-center space-y-2 relative">
                  <div
                    className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      getStepStatus("PENDING") === "completed" || getStepStatus("PENDING") === "current"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-semibold text-foreground">Chờ xác nhận</div>
                  <div className="text-[11px] text-muted-foreground hidden sm:block">Đơn mới tạo</div>
                </div>

                {/* Step 2: Đã xác nhận */}
                <div className="text-center space-y-2 relative">
                  <div
                    className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      getStepStatus("CONFIRMED") === "completed" || getStepStatus("CONFIRMED") === "current"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-semibold text-foreground">Đã xác nhận</div>
                  <div className="text-[11px] text-muted-foreground hidden sm:block">Đang chuẩn bị hàng</div>
                </div>

                {/* Step 3: Đang giao */}
                <div className="text-center space-y-2 relative">
                  <div
                    className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      getStepStatus("SHIPPING") === "completed" || getStepStatus("SHIPPING") === "current"
                        ? "bg-[#7C3AED] text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-semibold text-foreground">Đang giao</div>
                  <div className="text-[11px] text-muted-foreground hidden sm:block">Shipper đang giao</div>
                </div>

                {/* Step 4: Đã giao */}
                <div className="text-center space-y-2 relative">
                  <div
                    className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      getStepStatus("DELIVERED") === "current"
                        ? "bg-success text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-semibold text-foreground">Đã giao</div>
                  <div className="text-[11px] text-muted-foreground hidden sm:block">Hoàn tất đơn hàng</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-muted/60 border border-border rounded-xl space-y-1 text-sm">
              <div className="font-semibold text-foreground flex items-center gap-2">
                <XCircle className="w-5 h-5 text-destructive" />
                <span>Đơn hàng đã bị hủy</span>
              </div>
              {order.cancelReason && (
                <p className="text-xs text-muted-foreground pl-7">
                  Lý do: {order.cancelReason}
                </p>
              )}
            </div>
          )}

          {/* Delivery & Customer Info */}
          <div className="bg-muted/30 p-4 rounded-xl space-y-2 text-sm">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider text-muted-foreground">
              Thông tin nhận hàng
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-xs text-muted-foreground block">Người nhận:</span>
                <span className="font-medium text-foreground">{order.recipientName}</span> (
                <a href={`tel:${order.phone}`} className="text-primary hover:underline">
                  {order.phone}
                </a>
                )
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">Địa chỉ giao:</span>
                <span className="font-medium text-foreground">{order.address}</span>
              </div>
            </div>
          </div>

          {/* Items Summary */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">Danh sách sản phẩm</h3>
            <div className="divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-muted border border-border overflow-hidden shrink-0 relative">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        className="object-contain p-0.5"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-placeholder">
                        <Package className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm text-foreground block truncate">
                      {item.productName}
                    </span>
                    {item.variantLabel && (
                      <span className="text-xs text-muted-foreground block">
                        Phân loại: {item.variantLabel}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground block">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </span>
                  </div>
                  <div className="text-right font-bold text-sm text-foreground tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Total */}
          <div className="border-t border-border pt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Tạm tính tiền hàng:</span>
              <span className="tabular-nums font-medium text-foreground">
                {formatCurrency(order.subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground text-xs">
              <span>Phí vận chuyển:</span>
              <span className="tabular-nums font-medium text-foreground">
                {order.shippingFee === 0 ? "Miễn phí" : formatCurrency(order.shippingFee)}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex items-center justify-between text-accent text-xs font-medium">
                <span>Giảm giá voucher:</span>
                <span className="tabular-nums">-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="font-bold text-foreground">Tổng thanh toán:</span>
              <span className="text-lg font-bold text-primary tabular-nums">
                {formatCurrency(order.total)}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Phương thức:{" "}
              <strong>
                {order.paymentMethod === "SEPAY"
                  ? "Chuyển khoản online SePay"
                  : "Thanh toán khi nhận hàng (COD)"}
              </strong>
            </div>
          </div>

          {/* Cancel Order Option for Guest */}
          {order.status === "PENDING" && (
            <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Đơn hàng đang ở trạng thái <strong>Chờ xác nhận</strong>. Bạn có thể tự hủy đơn nếu muốn thay đổi thông tin.
              </p>
              <button
                onClick={() => setIsCancelModalOpen(true)}
                className="px-4 py-2 border border-destructive/30 text-destructive hover:bg-destructive-surface rounded-xl text-xs font-semibold transition-colors shrink-0"
              >
                Hủy đơn hàng này
              </button>
            </div>
          )}

          {order.status !== "PENDING" && order.status !== "CANCELLED" && (
            <div className="pt-4 border-t border-border text-xs text-muted-foreground">
              Đơn hàng của bạn đã được xác nhận và đang xử lý. Nếu cần thay đổi địa chỉ hoặc hủy đơn, vui lòng liên hệ Hotline cửa hàng:{" "}
              <a href={`tel:${storePhone}`} className="text-primary font-bold hover:underline">
                {storePhone}
              </a>
              .
            </div>
          )}
        </div>
      )}

      {/* Support Box */}
      <div className="bg-primary-surface border border-primary/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-primary flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" />
            <span>Cần hỗ trợ về đơn hàng?</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Đội ngũ tư vấn Minimart Sơn Lộc sẵn sàng hỗ trợ từ 8:00 - 21:30 hàng ngày.
          </p>
        </div>
        <a
          href={`tel:${storePhone}`}
          className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-sm hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 shrink-0 shadow-xs"
        >
          <Phone className="w-4 h-4" />
          <span>Hotline: {storePhone}</span>
        </a>
      </div>

      {/* Guest Cancel Order Dialog */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-card rounded-2xl border border-border max-w-md w-full p-6 shadow-lg space-y-4">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <span>Xác nhận hủy đơn #{order?.code}</span>
            </h3>

            <p className="text-xs text-muted-foreground">
              Vui lòng cho chúng tôi biết lý do bạn muốn hủy đơn hàng này:
            </p>

            <form onSubmit={handleCancelGuestOrder} className="space-y-4">
              <div>
                <textarea
                  rows={3}
                  required
                  placeholder="Ví dụ: Tôi muốn đổi địa chỉ nhận hàng, đặt nhầm số lượng..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full p-3 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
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
