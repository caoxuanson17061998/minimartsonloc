"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "./cart-context";
import { validateCartAction } from "@/modules/cart/cart.actions";
import { formatVnd } from "@/shared/format";
import type { ValidatedCart } from "@/modules/cart/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Trash2,
  Plus,
  Minus,
  AlertTriangle,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Truck,
  CheckCircle2,
} from "lucide-react";

const FREE_SHIPPING_THRESHOLD = 500000;

export function CartView() {
  const { items, updateQuantity, removeItem, totalCount } = useCart();
  const [validatedCart, setValidatedCart] = useState<ValidatedCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncWarnings, setSyncWarnings] = useState<string[]>([]);
  const [itemToDelete, setItemToDelete] = useState<{ variantId: string; productName: string } | null>(null);

  // Validate cart against server whenever items in cart change
  const runValidation = useCallback(async () => {
    if (items.length === 0) {
      setValidatedCart(null);
      setIsLoading(false);
      setSyncWarnings([]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await validateCartAction(items);
      if (res.success && res.data) {
        setValidatedCart(res.data);

        // Check if any quantity was reduced by server
        const warnings: string[] = [];
        for (const vItem of res.data.items) {
          if (vItem.unavailableReason && vItem.isAvailable) {
            warnings.push(vItem.unavailableReason);
            // Sync adjusted quantity to client context
            updateQuantity(vItem.variantId, vItem.quantity);
          }
        }
        setSyncWarnings(warnings);
      }
    } catch (e) {
      console.error("Failed to validate cart:", e);
    } finally {
      setIsLoading(false);
    }
  }, [items, updateQuantity]);

  const handleConfirmDelete = () => {
    if (itemToDelete) {
      removeItem(itemToDelete.variantId);
      setItemToDelete(null);
    }
  };

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  if (items.length === 0) {
    return (
      <Card className="p-8 md:p-16 text-center max-w-lg mx-auto shadow-xs">
        <div className="w-20 h-20 bg-primary-surface text-primary rounded-full flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
          Giỏ hàng của bạn đang trống
        </h2>
        <p className="text-sm text-muted-foreground mb-8">
          Hãy khám phá các sản phẩm gia dụng chất lượng cao tại Minimart Sơn Lộc và thêm vào giỏ hàng nhé!
        </p>
        <Button asChild className="gap-2 shadow-xs">
          <Link href="/san-pham">
            <span>Khám phá sản phẩm</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </Card>
    );
  }

  const subtotal = validatedCart?.subtotal ?? 0;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const amountNeededForFreeship = isFreeShipping ? 0 : FREE_SHIPPING_THRESHOLD - subtotal;
  const hasUnavailableItems = validatedCart?.hasUnavailableItems ?? false;

  return (
    <div className="space-y-6">
      {/* Sync / Adjustment Warnings */}
      {syncWarnings.length > 0 && (
        <div className="bg-warning-surface border border-warning/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-warning">Thông báo cập nhật tồn kho</h4>
            {syncWarnings.map((w, idx) => (
              <p key={idx} className="text-xs text-foreground/80">
                {w}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Free Shipping Alert Banner */}
      <div className="bg-primary-surface border border-primary/20 rounded-xl p-4 flex items-center gap-3">
        <Truck className="w-5 h-5 text-primary shrink-0" />
        <div className="text-xs md:text-sm">
          {isFreeShipping ? (
            <span className="text-success font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Đơn hàng của bạn đủ điều kiện nhận Miễn phí vận chuyển (Freeship)!
            </span>
          ) : (
            <span className="text-foreground">
              Mua thêm <strong className="text-primary font-bold">{formatVnd(amountNeededForFreeship)}</strong> để được{" "}
              <strong className="text-success">Miễn phí giao hàng</strong> toàn quốc (Đơn từ 500k).
            </span>
          )}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
            <div className="p-4 md:p-5 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-base md:text-lg text-foreground flex items-center gap-2">
                <span>Danh sách sản phẩm</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-muted rounded-full text-muted-foreground">
                  {totalCount} sản phẩm
                </span>
              </h2>
            </div>

            <div className="divide-y divide-border">
              {(validatedCart?.items || items.map((i) => ({
                variantId: i.variantId,
                productId: i.productId,
                productName: "Đang tải...",
                variantLabel: null,
                imageUrl: null,
                price: 0,
                salePrice: null,
                effectivePrice: 0,
                quantity: i.quantity,
                stockQty: 99,
                isAvailable: true,
              }))).map((item) => {
                const isOutOfStock = !item.isAvailable;

                return (
                  <div
                    key={item.variantId}
                    className={`p-4 md:p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${
                      isOutOfStock ? "bg-muted/40 opacity-75" : "hover:bg-muted/10"
                    }`}
                  >
                    {/* Thumbnail Image */}
                    <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-muted shrink-0 border border-border">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          SL
                        </div>
                      )}
                    </div>

                    {/* Info & Variants */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h3 className="font-semibold text-sm md:text-base text-foreground line-clamp-2">
                        {item.productName}
                      </h3>
                      {item.variantLabel && (
                        <div className="inline-block text-xs font-medium bg-muted px-2.5 py-0.5 rounded-md text-muted-foreground">
                          Phân loại: {item.variantLabel}
                        </div>
                      )}

                      {/* Out of stock warning tag */}
                      {isOutOfStock && (
                        <div className="text-xs font-semibold text-destructive flex items-center gap-1 mt-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{item.unavailableReason || "Hết hàng - Vui lòng xóa khỏi giỏ để tiếp tục"}</span>
                        </div>
                      )}

                      {/* Price display (Mobile view) */}
                      <div className="sm:hidden flex items-baseline gap-2 pt-1">
                        <span className="font-bold text-accent text-base">
                          {formatVnd(item.effectivePrice * item.quantity)}
                        </span>
                        {item.price > item.effectivePrice && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatVnd(item.price * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Selector & Delete Button */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-2 sm:pt-0">
                      {/* Quantity buttons */}
                      <div className="flex items-center border border-border rounded-lg bg-surface overflow-hidden h-9">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          disabled={item.quantity <= 1 || isOutOfStock || isLoading}
                          className="w-9 h-full rounded-none text-muted-foreground hover:bg-muted active:bg-muted/80 disabled:opacity-30 disabled:pointer-events-none"
                          aria-label="Giảm số lượng"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </Button>
                        <span className="w-9 text-center font-bold text-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.stockQty || isOutOfStock || isLoading}
                          className="w-9 h-full rounded-none text-muted-foreground hover:bg-muted active:bg-muted/80 disabled:opacity-30 disabled:pointer-events-none"
                          aria-label="Tăng số lượng"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      {/* Line Total (Desktop view) */}
                      <div className="hidden sm:block text-right min-w-[110px]">
                        <div className="font-bold text-accent text-base tabular-nums">
                          {formatVnd(item.effectivePrice * item.quantity)}
                        </div>
                        {item.price > item.effectivePrice && (
                          <div className="text-xs text-muted-foreground line-through tabular-nums">
                            {formatVnd(item.price * item.quantity)}
                          </div>
                        )}
                      </div>

                      {/* Delete button with confirmation */}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setItemToDelete({ variantId: item.variantId, productName: item.productName })}
                        className="w-9 h-9 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive-surface transition-colors"
                        aria-label={`Xóa ${item.productName} khỏi giỏ`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
            <Link
              href="/san-pham"
              className="hover:text-primary hover:underline flex items-center gap-1 font-medium"
            >
              ← Tiếp tục mua sắm
            </Link>
            <span>Giá và phí giao hàng sẽ được chốt tại bước Thanh toán</span>
          </div>
        </div>

        {/* Right Column: Sticky Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-6 shadow-xs space-y-5 sticky top-24">
            <h3 className="font-bold text-lg text-foreground border-b border-border pb-4">
              Tóm tắt đơn hàng
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-foreground">
                <span className="text-muted-foreground">Tạm tính:</span>
                <span className="font-semibold tabular-nums">{formatVnd(subtotal)}</span>
              </div>

              <div className="flex justify-between text-foreground">
                <span className="text-muted-foreground">Phí vận chuyển:</span>
                <span className="font-semibold tabular-nums">
                  {isFreeShipping ? (
                    <span className="text-success">Miễn phí</span>
                  ) : (
                    <span>30.000đ (tạm tính)</span>
                  )}
                </span>
              </div>

              <Separator />

              <div className="flex justify-between items-baseline pt-1">
                <span className="font-bold text-base text-foreground">Tổng thanh toán:</span>
                <div className="text-right">
                  <div className="font-bold text-xl md:text-2xl text-primary tabular-nums">
                    {formatVnd(subtotal + (isFreeShipping ? 0 : 30000))}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    (Đã bao gồm VAT nếu có)
                  </span>
                </div>
              </div>
            </div>

            {hasUnavailableItems && (
              <Alert variant="destructive">
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription className="text-xs">
                  Giỏ hàng của bạn chứa sản phẩm hết hàng hoặc ngừng kinh doanh. Vui lòng xóa các sản phẩm này để tiếp tục đặt hàng.
                </AlertDescription>
              </Alert>
            )}

            <Button
              asChild={!hasUnavailableItems && !isLoading}
              disabled={hasUnavailableItems || isLoading}
              className="w-full py-6 text-base font-bold gap-2 shadow-xs"
            >
              {hasUnavailableItems || isLoading ? (
                <span>Tiến hành đặt hàng</span>
              ) : (
                <Link href="/thanh-toan">
                  <span>Tiến hành đặt hàng</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              )}
            </Button>

            {/* Shop Guarantees */}
            <div className="pt-3 border-t border-border space-y-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-success" />
                <span>100% hàng chính hãng, bảo hành chuẩn</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-primary" />
                <span>Giao hàng nhanh toàn quốc</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(itemToDelete)}
        onOpenChange={(open) => {
          if (!open) setItemToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa sản phẩm</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa sản phẩm <strong className="text-foreground">{itemToDelete?.productName}</strong> khỏi giỏ hàng?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setItemToDelete(null)}
            >
              Hủy bỏ
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Xác nhận xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

