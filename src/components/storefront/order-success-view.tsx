"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatVnd } from "@/shared/format";
import type { OrderWithDetails } from "@/modules/order/types";
import {
  CheckCircle2,
  Copy,
  Check,
  Package,
  Phone,
  MapPin,
  CreditCard,
  Banknote,
  ArrowRight,
  Search,
} from "lucide-react";

interface OrderSuccessViewProps {
  order: OrderWithDetails;
  storePhone?: string;
}

export function OrderSuccessView({ order, storePhone = "0912345678" }: OrderSuccessViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(order.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Success Banner */}
      <div className="bg-card rounded-2xl border border-border p-6 md:p-10 text-center shadow-xs space-y-4">
        <div className="w-16 h-16 bg-success-surface text-success rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Đặt hàng thành công!
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Cảm ơn bạn đã mua hàng tại Minimart Sơn Lộc. Chúng tôi đã nhận được đơn hàng và sẽ liên hệ sớm nhất qua SĐT của bạn. Hotline hỗ trợ: <strong className="text-foreground">{storePhone}</strong>.
          </p>
        </div>

        {/* Order Code Highlight Card */}
        <div className="bg-muted/60 border border-border rounded-xl p-4 max-w-md mx-auto flex items-center justify-between gap-4">
          <div className="text-left">
            <span className="text-xs text-muted-foreground block font-medium">
              Mã đơn hàng của bạn:
            </span>
            <span className="text-lg md:text-xl font-bold text-primary tracking-wide">
              {order.code}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-card border border-border hover:bg-muted text-xs font-semibold text-foreground transition-colors shadow-2xs"
            aria-label="Sao chép mã đơn hàng"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-success" />
                <span className="text-success">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-muted-foreground" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Order Details & Summary Card */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
        <div className="p-5 md:p-6 border-b border-border">
          <h2 className="font-bold text-base md:text-lg text-foreground flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            <span>Chi tiết đơn hàng</span>
          </h2>
        </div>

        <div className="p-5 md:p-6 space-y-6">
          {/* Recipient & Delivery info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-muted/30 p-4 rounded-xl border border-border">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-muted-foreground font-medium min-w-20">Người nhận:</span>
                <span className="font-semibold text-foreground">{order.recipientName}</span>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-muted-foreground mt-0.5" />
                <span className="font-semibold text-foreground">{order.phone}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <span className="text-foreground">{order.address}</span>
              </div>
            </div>

            <div className="space-y-2 md:border-l md:border-border md:pl-4">
              <div className="flex items-start gap-2">
                <span className="text-muted-foreground font-medium min-w-28">Thanh toán:</span>
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  {order.paymentMethod === "SEPAY" ? (
                    <>
                      <CreditCard className="w-4 h-4 text-primary" />
                      <span>Chuyển khoản SePay</span>
                    </>
                  ) : (
                    <>
                      <Banknote className="w-4 h-4 text-primary" />
                      <span>Thanh toán COD</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <span className="text-muted-foreground font-medium min-w-28">Trạng thái:</span>
                <span
                  className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    order.paymentStatus === "PAID"
                      ? "bg-success-surface text-success"
                      : "bg-warning-surface text-warning"
                  }`}
                >
                  {order.paymentStatus === "PAID" ? "Đã thanh toán" : "Chờ xác nhận"}
                </span>
              </div>

              {order.note && (
                <div className="text-xs text-muted-foreground pt-1">
                  <strong>Ghi chú:</strong> {order.note}
                </div>
              )}
            </div>
          </div>

          {/* Purchased Items List */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-foreground">Sản phẩm đã đặt:</h3>
            <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
              {order.items.map((item) => (
                <div key={item.id} className="p-3.5 flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0 border border-border">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                        SL
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs md:text-sm text-foreground line-clamp-1">
                      {item.productName}
                    </p>
                    {item.variantLabel && (
                      <p className="text-[11px] text-muted-foreground">
                        Phân loại: {item.variantLabel}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Số lượng: <strong className="text-foreground">{item.quantity}</strong> ×{" "}
                      {formatVnd(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right font-bold text-sm text-foreground tabular-nums">
                    {formatVnd(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Calculations Breakdown */}
          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Tạm tính:</span>
              <span className="text-foreground font-medium tabular-nums">
                {formatVnd(order.subtotal)}
              </span>
            </div>

            {order.discountAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Giảm giá ({order.couponCode || "Voucher"}):</span>
                <span className="font-bold tabular-nums">-{formatVnd(order.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-muted-foreground">
              <span>Phí vận chuyển:</span>
              <span className="text-foreground font-medium tabular-nums">
                {order.shippingFee === 0 ? (
                  <span className="text-success font-semibold">Miễn phí</span>
                ) : (
                  formatVnd(order.shippingFee)
                )}
              </span>
            </div>

            <div className="flex justify-between text-base font-bold text-foreground border-t border-border pt-3">
              <span>Tổng thanh toán:</span>
              <span className="text-xl text-primary tabular-nums">
                {formatVnd(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-muted/40 p-5 md:p-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href={`/tra-cuu-don-hang?code=${order.code}&phone=${order.phone}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border bg-card hover:bg-muted text-sm font-semibold text-foreground transition-colors shadow-2xs"
          >
            <Search className="w-4 h-4 text-primary" />
            <span>Theo dõi đơn hàng</span>
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary-hover transition-colors shadow-xs"
          >
            <span>Tiếp tục mua hàng</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
