"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { formatVnd } from "@/shared/format";

interface PdpMobileStickyBarProps {
  effectivePrice: number;
  basePrice: number;
  isDiscounted: boolean;
  isOutOfStock: boolean;
  onAddToCart: () => void;
}

export function PdpMobileStickyBar({
  effectivePrice,
  basePrice,
  isDiscounted,
  isOutOfStock,
  onAddToCart,
}: PdpMobileStickyBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border p-3 shadow-lg md:hidden">
      <div className="flex items-center justify-between gap-4 max-w-[1280px] mx-auto">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">Tổng tiền</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-accent">
              {formatVnd(effectivePrice)}
            </span>
            {isDiscounted && (
              <span className="text-xs text-muted-foreground line-through">
                {formatVnd(basePrice)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className="flex-1 max-w-[200px] py-3 px-4 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-primary-hover active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed transition-all min-h-[44px]"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{isOutOfStock ? "Hết hàng" : "Thêm vào giỏ"}</span>
        </button>
      </div>
    </div>
  );
}
