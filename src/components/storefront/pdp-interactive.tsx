"use client";

import React, { useState } from "react";
import { ShoppingBag, Truck, RotateCcw, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { formatVnd, formatDiscountPercent } from "@/shared/format";
import { useCart } from "./cart-context";
import { PdpVariantSelector } from "./pdp-variant-selector";
import { PdpQuantitySelector } from "./pdp-quantity-selector";
import { PdpMobileStickyBar } from "./pdp-mobile-sticky-bar";
import type { StorefrontProductDetail, ProcessedVariant } from "@/modules/catalog/product.service";

interface PdpInteractiveProps {
  product: StorefrontProductDetail;
}

export function PdpInteractive({ product }: PdpInteractiveProps) {
  const { addItem } = useCart();

  // Find initial variant (default variant or first variant)
  const defaultVariant = product.variants.find((v: ProcessedVariant) => v.isDefault) || product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id || ""
  );
  const [quantity, setQuantity] = useState(1);

  const currentVariant =
    product.variants.find((v: ProcessedVariant) => v.id === selectedVariantId) || defaultVariant;

  const effectivePrice = currentVariant?.effectivePrice ?? product.effectivePrice;
  const basePrice = currentVariant?.basePrice ?? product.basePrice;
  const isDiscounted = currentVariant?.isDiscounted ?? product.isDiscounted;
  const discountPercentage = currentVariant?.discountPercentage ?? product.discountPercentage;
  const appliedPromotionName = currentVariant?.appliedPromotionName ?? product.appliedPromotionName;
  const stockQty = currentVariant ? currentVariant.stockQty : (product.totalStock ?? 0);
  const isOutOfStock =
    stockQty <= 0 ||
    product.totalStock <= 0 ||
    currentVariant?.stockStatus === "OUT_OF_STOCK" ||
    product.stockStatus === "OUT_OF_STOCK";
  const stockStatus = isOutOfStock
    ? "OUT_OF_STOCK"
    : (currentVariant?.stockStatus ?? product.stockStatus);
  const stockLabel = isOutOfStock
    ? "Hết hàng"
    : (currentVariant?.stockLabel ?? product.stockLabel);

  const handleAddToCart = () => {
    if (isOutOfStock || !currentVariant) return;
    addItem(currentVariant.id, product.id, quantity);
  };

  return (
    <div className="space-y-6">
      {/* Title & Category */}
      <div className="space-y-2">
        {product.category && (
          <p className="text-xs font-semibold text-primary uppercase tracking-wider">
            {product.category.name}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
          {product.name}
        </h1>

        {/* Stock Badge */}
        <div className="flex items-center gap-2 pt-1">
          {stockStatus === "IN_STOCK" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-success-surface text-success border border-success/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Còn hàng ({stockQty} sản phẩm)</span>
            </span>
          ) : stockStatus === "LOW_STOCK" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-surface text-warning border border-warning/20">
              <Clock className="w-3.5 h-3.5" />
              <span>{stockLabel}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-destructive-surface text-destructive border border-destructive/20">
              <span>Hết hàng</span>
            </span>
          )}
        </div>
      </div>

      {/* Pricing Block */}
      <div className="p-4 rounded-2xl bg-muted/40 border border-border space-y-2">
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold text-accent">
            {formatVnd(effectivePrice)}
          </span>
          {isDiscounted && (
            <>
              <span className="text-sm font-medium text-muted-foreground line-through">
                {formatVnd(basePrice)}
              </span>
              <span className="bg-accent text-accent-foreground font-bold text-xs px-2 py-0.5 rounded-md shadow-2xs">
                {formatDiscountPercent(discountPercentage)}
              </span>
            </>
          )}
        </div>
        {appliedPromotionName && (
          <p className="text-xs font-medium text-accent flex items-center gap-1">
            <span>🎉 Áp dụng: {appliedPromotionName}</span>
          </p>
        )}
      </div>

      {/* Variant Selector */}
      <PdpVariantSelector
        attributeName={product.variantAttributeName}
        variants={product.variants}
        selectedVariantId={selectedVariantId}
        onSelectVariant={(id) => {
          setSelectedVariantId(id);
          setQuantity(1); // Reset quantity on variant switch
        }}
      />

      {/* Quantity Selector & Action Button */}
      <div className="space-y-4 pt-2">
        <PdpQuantitySelector
          quantity={quantity}
          maxQuantity={Math.max(1, stockQty)}
          onChange={setQuantity}
          disabled={isOutOfStock}
        />

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full py-3.5 px-6 rounded-xl bg-primary text-primary-foreground font-bold text-base flex items-center justify-center gap-2.5 shadow-sm hover:bg-primary-hover active:scale-99 disabled:opacity-50 disabled:cursor-not-allowed transition-all min-h-[48px]"
        >
          <ShoppingBag className="w-5 h-5" />
          <span>{isOutOfStock ? "Sản phẩm tạm hết hàng" : "Thêm vào giỏ hàng"}</span>
        </button>
      </div>

      {/* Store Commitments Guarantee Box */}
      <div className="p-4 rounded-2xl border border-border bg-card space-y-3 shadow-2xs">
        <p className="text-xs font-bold text-foreground uppercase tracking-wider">
          Cam kết dịch vụ tại Minimart Sonloc
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-primary shrink-0" />
            <span>Miễn phí vận chuyển từ 500.000đ</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-primary shrink-0" />
            <span>Giao hàng toàn quốc trong 2-4 ngày</span>
          </div>
          <div className="flex items-center gap-2.5">
            <RotateCcw className="w-4 h-4 text-primary shrink-0" />
            <span>Đổi trả miễn phí trong 7 ngày</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
            <span>Đồ gia dụng chính hãng 100%</span>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bar */}
      <PdpMobileStickyBar
        effectivePrice={effectivePrice}
        basePrice={basePrice}
        isDiscounted={isDiscounted}
        isOutOfStock={isOutOfStock}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
