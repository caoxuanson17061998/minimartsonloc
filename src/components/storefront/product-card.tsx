"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, ImageOff } from "lucide-react";
import { formatVnd, formatDiscountPercent } from "@/shared/format";
import { useCart } from "./cart-context";
import type { StorefrontProductItem } from "@/modules/catalog/product.service";

interface ProductCardProps {
  product: StorefrontProductItem;
  className?: string;
}

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const { addItem } = useCart();

  const variants = product?.variants || [];
  const variantStockSum = variants.length > 0
    ? variants.reduce((acc, v) => acc + (v.stockQty ?? 0), 0)
    : (product?.totalStock ?? 0);
  const isOutOfStock =
    product?.stockStatus === "OUT_OF_STOCK" ||
    (product?.totalStock ?? 0) <= 0 ||
    variantStockSum <= 0;
  const isLowStock = !isOutOfStock && product?.stockStatus === "LOW_STOCK";

  // Check if product has real variant options
  const hasMultipleVariants =
    Boolean(product?.variantAttributeName) &&
    variants.some((v) => !v.isDefault && v.optionValue);

  const defaultVariant = variants.find((v) => v.isDefault) || variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || !defaultVariant || !product) return;
    addItem(defaultVariant.id, product.id, 1);
  };

  return (
    <div
      className={`group relative flex flex-col bg-card rounded-xl border border-border overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/30 ${
        isOutOfStock ? "opacity-80" : ""
      } ${className}`}
    >
      {/* 1:1 Aspect Ratio Image Container */}
      <Link
        href={`/san-pham/${product.slug}`}
        className="relative w-full aspect-square bg-muted/15 overflow-hidden p-3 shrink-0 flex items-center justify-center"
      >
        {product.primaryImage ? (
          <img
            src={product.primaryImage}
            alt={product.name}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = "none";
              const nextEl = e.currentTarget.parentElement?.querySelector(".img-fallback");
              if (nextEl) {
                (nextEl as HTMLElement).style.display = "flex";
              }
            }}
          />
        ) : null}

        <div
          className={`img-fallback w-full h-full flex-col items-center justify-center bg-muted/40 text-placeholder rounded-lg ${
            product.primaryImage ? "hidden" : "flex"
          }`}
        >
          <ImageOff className="w-8 h-8 mb-1 text-muted-foreground/50" />
          <span className="text-[11px] text-muted-foreground/70">Chưa có ảnh</span>
        </div>

        {/* Discount Badge */}
        {product.isDiscounted && product.discountPercentage > 0 && (
          <span className="absolute top-2 left-2 bg-accent text-accent-foreground font-bold text-[11px] px-2 py-0.5 rounded-md shadow-xs z-20 pointer-events-none">
            {formatDiscountPercent(product.discountPercentage)}
          </span>
        )}

        {/* Stock Badges (Only shown for Low Stock or Out of Stock) */}
        {isOutOfStock ? (
          <span className="absolute bottom-2 left-2 right-2 bg-destructive text-white font-bold text-xs py-1 rounded-md text-center shadow-md z-20 pointer-events-none">
            Hết hàng
          </span>
        ) : isLowStock ? (
          <span className="absolute bottom-2 left-2 bg-warning-surface text-warning border border-warning/30 font-semibold text-[11px] px-2 py-0.5 rounded-md shadow-xs z-20 pointer-events-none">
            {product.stockLabel}
          </span>
        ) : null}
      </Link>

      {/* Product Information */}
      <div className="flex flex-col flex-1 p-3.5 pt-2 justify-between space-y-2">
        <div className="space-y-1">
          {product.category && (
            <p className="text-[11px] text-muted-foreground line-clamp-1">
              {product.category.name}
            </p>
          )}
          <Link
            href={`/san-pham/${product.slug}`}
            className="block text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors leading-snug min-h-[2.5rem]"
            title={product.name}
          >
            {product.name}
          </Link>
        </div>

        {/* Pricing Block */}
        <div className="flex items-end justify-between gap-2 pt-1 border-t border-border/40">
          <div className="flex flex-col">
            <span className="text-base font-bold text-accent">
              {formatVnd(product.effectivePrice)}
            </span>
            {product.isDiscounted && (
              <span className="text-xs text-muted-foreground line-through">
                {formatVnd(product.basePrice)}
              </span>
            )}
          </div>

          {/* Quick Add Button or View Details */}
          {!isOutOfStock && !hasMultipleVariants && defaultVariant ? (
            <button
              onClick={handleQuickAdd}
              className="w-9 h-9 rounded-lg bg-primary-surface text-primary hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors shadow-xs active:scale-95"
              aria-label={`Thêm ${product.name} vào giỏ`}
              title="Thêm vào giỏ"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          ) : hasMultipleVariants && !isOutOfStock ? (
            <Link
              href={`/san-pham/${product.slug}`}
              className="text-xs font-semibold text-primary hover:underline py-1.5 px-2 bg-primary-surface rounded-lg"
            >
              Chọn loại
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
