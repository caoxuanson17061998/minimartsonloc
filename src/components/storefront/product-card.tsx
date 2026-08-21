"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, ImageOff } from "lucide-react";
import { formatVnd, formatDiscountPercent } from "@/shared/format";
import { useCart } from "./cart-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { StorefrontProductItem } from "@/modules/catalog/product.service";

interface ProductCardProps {
  product: StorefrontProductItem;
  className?: string;
}

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const { addItem } = useCart();
  const [imageError, setImageError] = useState(false);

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
        {product.primaryImage && !imageError ? (
          <Image
            src={product.primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-muted/40 text-placeholder rounded-lg">
            <ImageOff className="w-8 h-8 mb-1 text-muted-foreground/50" />
            <span className="text-[11px] text-muted-foreground/70">Chưa có ảnh</span>
          </div>
        )}

        {/* Discount Badge */}
        {product.isDiscounted && product.discountPercentage > 0 && (
          <Badge variant="accent" className="absolute top-2 left-2 font-bold text-[12px] px-2 py-0.5 shadow-xs z-20 pointer-events-none rounded">
            {formatDiscountPercent(product.discountPercentage)}
          </Badge>
        )}

        {/* Stock Badges (Only shown for Low Stock or Out of Stock) */}
        {isOutOfStock ? (
          <Badge variant="destructive" className="absolute bottom-2 left-2 right-2 font-bold text-xs py-1 rounded-md text-center justify-center shadow-md z-20 pointer-events-none">
            Hết hàng
          </Badge>
        ) : isLowStock ? (
          <Badge variant="warning" className="absolute bottom-2 left-2 font-semibold text-[11px] px-2 py-0.5 rounded-md shadow-xs z-20 pointer-events-none">
            {product.stockLabel}
          </Badge>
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
            <Button
              size="icon"
              variant="primary-surface"
              onClick={handleQuickAdd}
              className="rounded-lg shadow-xs active:scale-95"
              aria-label={`Thêm ${product.name} vào giỏ`}
              title="Thêm vào giỏ"
            >
              <ShoppingBag className="w-4 h-4" />
            </Button>
          ) : hasMultipleVariants && !isOutOfStock ? (
            <Button
              variant="primary-surface"
              size="sm"
              asChild
              className="text-xs font-semibold rounded-lg"
            >
              <Link href={`/san-pham/${product.slug}`}>
                Chọn loại
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
