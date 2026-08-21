"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart-context";
import { validateCartAction } from "@/modules/cart/cart.actions";
import { createOrderAction, validateCouponAction } from "@/modules/order/order.actions";
import { formatVnd } from "@/shared/format";
import { isValidVietnamPhone } from "@/shared/phone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import type { ValidatedCart } from "@/modules/cart/types";
import type { StoreSettings } from "@prisma/client";
import {
  CreditCard,
  Banknote,
  ShieldCheck,
  Tag,
  AlertCircle,
  Lock,
  ArrowLeft,
  Loader2,
  Check,
} from "lucide-react";

interface CheckoutFormProps {
  settings: StoreSettings;
  initialCustomer?: {
    name: string;
    phoneNormalized: string;
    lastAddress: string | null;
  } | null;
}

export function CheckoutForm({ settings, initialCustomer }: CheckoutFormProps) {
  const { items, clearCart, totalCount } = useCart();

  // Form State
  const [recipientName, setRecipientName] = useState(initialCustomer?.name || "");
  const [phone, setPhone] = useState(initialCustomer?.phoneNormalized || "");
  const [address, setAddress] = useState(initialCustomer?.lastAddress || "");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "SEPAY">(
    settings.codEnabled ? "COD" : "SEPAY"
  );

  // Validation & Cart State
  const [validatedCart, setValidatedCart] = useState<ValidatedCart | null>(null);
  const [isCartValidating, setIsCartValidating] = useState(true);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [isCouponLoading, setIsCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    message?: string;
  } | null>(null);

  // Submit State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderCompleted, setIsOrderCompleted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Initialize Idempotency Key
  useEffect(() => {
    const key = `idemp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    setIdempotencyKey(key);
  }, []);

  // Validate cart with server
  useEffect(() => {
    async function loadCart() {
      if (items.length === 0) {
        setIsCartValidating(false);
        return;
      }

      setIsCartValidating(true);
      try {
        const res = await validateCartAction(items);
        if (res.success && res.data) {
          setValidatedCart(res.data);
        }
      } catch (err) {
        console.error("Cart validation error:", err);
      } finally {
        setIsCartValidating(false);
      }
    }

    loadCart();
  }, [items]);

  // Handle Apply Coupon
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Vui lòng nhập mã giảm giá.");
      return;
    }

    setIsCouponLoading(true);
    setCouponError(null);

    const subtotal = validatedCart?.subtotal ?? 0;
    try {
      const res = await validateCouponAction(code, subtotal);
      if (res.isValid) {
        setAppliedCoupon({
          code,
          discountAmount: res.discountAmount,
          message: res.message,
        });
        setCouponError(null);
      } else {
        setAppliedCoupon(null);
        setCouponError(res.message || "Mã giảm giá không hợp lệ.");
      }
    } catch {
      setCouponError("Đã có lỗi xảy ra khi kiểm tra mã giảm giá.");
    } finally {
      setIsCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  // Handle Order Submission
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!recipientName.trim() || recipientName.trim().length < 2) {
      setFormError("Họ và tên người nhận phải có ít nhất 2 ký tự.");
      return;
    }

    if (!isValidVietnamPhone(phone)) {
      setFormError("Số điện thoại không đúng định dạng Việt Nam (10 chữ số, ví dụ 0912345678).");
      return;
    }

    if (!address.trim() || address.trim().length < 5) {
      setFormError("Địa chỉ giao hàng phải chi tiết (tối thiểu 5 ký tự).");
      return;
    }

    if (!validatedCart || validatedCart.items.length === 0) {
      setFormError("Giỏ hàng của bạn đang trống.");
      return;
    }

    if (validatedCart.hasUnavailableItems) {
      setFormError("Giỏ hàng có sản phẩm không khả dụng. Vui lòng quay lại giỏ hàng để cập nhật.");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim() || null,
        paymentMethod,
        items: items.map((i) => ({
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code || null,
        idempotencyKey,
      };

      const result = await createOrderAction(orderPayload);

      if (result.success && result.data) {
        setIsOrderCompleted(true);
        // Clear client cart after order is safely created
        clearCart();

        const targetUrl = paymentMethod === "SEPAY"
          ? `/thanh-toan/cho-thanh-toan?code=${result.data.code}`
          : `/thanh-toan/thanh-cong?code=${result.data.code}`;
        window.location.assign(targetUrl);
      } else {
        setFormError(result.error || "Không thể tạo đơn hàng. Vui lòng thử lại.");
        // Reset idempotency key on failure so next attempt won't be blocked
        setIdempotencyKey(`idemp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error("Order submission error:", err);
      setFormError("Lỗi kết nối máy chủ. Vui lòng thử lại sau giây lát.");
      setIsSubmitting(false);
    }
  };

  if (isOrderCompleted) {
    return (
      <div className="bg-card rounded-2xl border border-border p-12 text-center max-w-lg mx-auto shadow-xs space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
        <h2 className="text-xl font-bold text-foreground">Đang hoàn tất đơn hàng...</h2>
        <p className="text-sm text-muted-foreground">Vui lòng chờ chuyển hướng đến trang xác nhận.</p>
      </div>
    );
  }

  if (items.length === 0 && !isCartValidating && !isSubmitting) {
    return (
      <div className="bg-card rounded-2xl border border-border p-8 md:p-12 text-center max-w-lg mx-auto shadow-xs">
        <h2 className="text-xl font-bold text-foreground mb-2">Giỏ hàng của bạn đang trống</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Vui lòng thêm sản phẩm vào giỏ hàng trước khi tiến hành thanh toán.
        </p>
        <Link
          href="/san-pham"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary-hover transition-colors"
        >
          <span>Khám phá sản phẩm</span>
        </Link>
      </div>
    );
  }

  const subtotal = validatedCart?.subtotal ?? 0;
  const isFreeShipping = subtotal >= settings.freeShippingThreshold;
  const shippingFee = isFreeShipping ? 0 : settings.shippingFee;
  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const total = Math.max(0, subtotal - discountAmount) + shippingFee;

  return (
    <form onSubmit={handleSubmitOrder} className="space-y-6">
      {/* Global Form Error */}
      {formError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="w-5 h-5" />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      {/* 2-Column Checkout Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Details (60%) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Customer Information */}
          <Card className="shadow-xs">
            <CardHeader className="flex flex-row items-center gap-3 border-b border-border pb-4 space-y-0">
              <div className="w-8 h-8 rounded-full bg-primary-surface text-primary font-bold text-sm flex items-center justify-center">
                1
              </div>
              <CardTitle className="text-lg font-bold">Thông tin người nhận</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 pt-5">
              {/* Recipient Name */}
              <div className="space-y-1.5">
                <Label htmlFor="recipientName" className="text-sm font-semibold">
                  Họ và tên người nhận <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="recipientName"
                  name="recipientName"
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-sm font-semibold">
                  Số điện thoại nhận hàng <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="Ví dụ: 0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Minimart Sơn Lộc sẽ liên hệ số điện thoại này để xác nhận giao hàng.
                </p>
              </div>

              {/* Delivery Address */}
              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-sm font-semibold">
                  Địa chỉ nhận hàng chi tiết <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="address"
                  name="address"
                  required
                  rows={3}
                  placeholder="Số nhà, tên ngõ/đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="resize-none"
                />
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <Label htmlFor="note" className="text-sm font-semibold">
                  Ghi chú đơn hàng (tuỳ chọn)
                </Label>
                <Input
                  id="note"
                  name="note"
                  type="text"
                  placeholder="Ví dụ: Giao hàng giờ hành chính, gọi trước khi giao"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Payment Method */}
          <Card className="shadow-xs">
            <CardHeader className="flex flex-row items-center gap-3 border-b border-border pb-4 space-y-0">
              <div className="w-8 h-8 rounded-full bg-primary-surface text-primary font-bold text-sm flex items-center justify-center">
                2
              </div>
              <CardTitle className="text-lg font-bold">Phương thức thanh toán</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 pt-5">
              {/* Option 1: COD */}
              {settings.codEnabled && (
                <label
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "COD"
                      ? "border-primary bg-primary-surface/40 ring-2 ring-primary/20"
                      : "border-border hover:bg-muted/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 w-4 h-4 text-primary focus:ring-primary"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-foreground flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-primary" />
                        <span>Thanh toán khi nhận hàng (COD)</span>
                      </span>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-md text-muted-foreground font-medium">
                        Khuyên dùng
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Khách hàng thanh toán tiền mặt cho nhân viên giao hàng sau khi nhận và kiểm tra hàng.
                    </p>
                  </div>
                </label>
              )}

              {/* Option 2: VietQR SePay */}
              {settings.sepayEnabled && (
                <label
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === "SEPAY"
                      ? "border-primary bg-primary-surface/40 ring-2 ring-primary/20"
                      : "border-border hover:bg-muted/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="SEPAY"
                    checked={paymentMethod === "SEPAY"}
                    onChange={() => setPaymentMethod("SEPAY")}
                    className="mt-1 w-4 h-4 text-primary focus:ring-primary"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-foreground flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-primary" />
                        <span>Chuyển khoản VietQR qua SePay</span>
                      </span>
                      <span className="text-xs bg-success-surface text-success px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Tự động 30s
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Quét mã QR bằng mọi app ngân hàng (MB, VCB, Techcombank, VPBank...). Hệ thống tự động xác nhận đơn ngay khi nhận tiền.
                    </p>
                  </div>
                </label>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Order Summary (40%) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 shadow-xs space-y-5 sticky top-24">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-4 flex items-center justify-between">
              <span>Đơn hàng của bạn</span>
              <span className="text-xs font-semibold text-muted-foreground">
                {totalCount} sản phẩm
              </span>
            </h3>

            {/* Compact Items List */}
            <div className="max-h-60 overflow-y-auto divide-y divide-border pr-1">
              {(validatedCart?.items || []).map((item) => (
                <div key={item.variantId} className="py-3 flex items-center gap-3">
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
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">
                        SL
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-foreground line-clamp-1">
                      {item.productName}
                    </p>
                    {item.variantLabel && (
                      <p className="text-[11px] text-muted-foreground">
                        Phân loại: {item.variantLabel}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      SL: <strong className="text-foreground">{item.quantity}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xs md:text-sm text-foreground tabular-nums">
                      {formatVnd(item.effectivePrice * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Section */}
            <div className="pt-2 border-t border-border">
              {appliedCoupon ? (
                <div className="bg-success-surface border border-success/30 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-success" />
                    <div>
                      <div className="text-xs font-bold text-success">
                        Mã: {appliedCoupon.code} (-{formatVnd(appliedCoupon.discountAmount)})
                      </div>
                      {appliedCoupon.message && (
                        <div className="text-[11px] text-foreground/80">
                          {appliedCoupon.message}
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveCoupon}
                    className="text-xs text-destructive hover:text-destructive hover:bg-destructive-surface h-auto py-1 px-2"
                  >
                    Xóa
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type="text"
                        placeholder="Nhập mã giảm giá..."
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          setCouponError(null);
                        }}
                        className="pl-9 text-xs uppercase placeholder:normal-case h-10"
                      />
                      <Tag className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleApplyCoupon}
                      disabled={isCouponLoading || !couponInput.trim()}
                      className="h-10 px-4 text-xs font-semibold"
                    >
                      {isCouponLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Áp dụng"
                      )}
                    </Button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-destructive font-medium">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="border-t border-border pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-foreground">
                <span className="text-muted-foreground">Tạm tính:</span>
                <span className="font-semibold tabular-nums">{formatVnd(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Giảm giá voucher:</span>
                  <span className="font-bold tabular-nums">-{formatVnd(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-foreground">
                <span className="text-muted-foreground">Phí giao hàng:</span>
                <span className="font-semibold tabular-nums">
                  {isFreeShipping ? (
                    <span className="text-success">Miễn phí</span>
                  ) : (
                    formatVnd(shippingFee)
                  )}
                </span>
              </div>

              <Separator />

              <div className="flex justify-between items-baseline pt-1">
                <span className="font-bold text-base text-foreground">Tổng thanh toán:</span>
                <div className="text-right">
                  <div className="font-bold text-2xl text-primary tabular-nums">
                    {formatVnd(total)}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    (Đã bao gồm VAT)
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting || isCartValidating || validatedCart?.hasUnavailableItems}
              className="w-full py-6 text-base font-bold gap-2 shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Đang xử lý đơn hàng...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {paymentMethod === "SEPAY" ? "Tiếp tục thanh toán VietQR" : "Đặt hàng ngay (COD)"}
                  </span>
                </>
              )}
            </Button>

            {/* Security Guarantees */}
            <div className="pt-2 text-center space-y-1">
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-success" />
                <span>Bảo mật thông tin & Kiểm tra hàng trước khi thanh toán</span>
              </p>
            </div>
          </Card>

          <div className="text-center">
            <Link
              href="/gio-hang"
              className="text-xs text-muted-foreground hover:text-primary hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Quay lại giỏ hàng
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
