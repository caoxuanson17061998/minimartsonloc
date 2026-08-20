"use client";

import React from "react";
import { formatVnd } from "@/shared/format";
import type { ProcessedVariant } from "@/modules/catalog/product.service";

interface PdpVariantSelectorProps {
  attributeName?: string | null;
  variants: ProcessedVariant[];
  selectedVariantId: string;
  onSelectVariant: (variantId: string) => void;
}

export function PdpVariantSelector({
  attributeName,
  variants = [],
  selectedVariantId,
  onSelectVariant,
}: PdpVariantSelectorProps) {
  // If only 1 variant and it's the default without optionValue, do not display selector
  const realVariants = variants.filter((v) => !v.isDefault && v.optionValue);
  if (realVariants.length === 0) {
    return null;
  }

  const label = attributeName || "Lựa chọn";

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-foreground uppercase tracking-wider">
          {label}:
        </span>
        <span className="text-muted-foreground">
          {variants.find((v) => v.id === selectedVariantId)?.optionValue}
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {variants.map((v) => {
          const isSelected = v.id === selectedVariantId;
          const isOutOfStock = v.stockQty <= 0;

          return (
            <button
              key={v.id}
              type="button"
              disabled={isOutOfStock}
              onClick={() => onSelectVariant(v.id)}
              className={`relative px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 min-h-[44px] ${
                isSelected
                  ? "border-primary bg-primary-surface text-primary shadow-xs ring-2 ring-primary/20"
                  : isOutOfStock
                  ? "border-border/60 bg-muted/40 text-muted-foreground/60 cursor-not-allowed line-through"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/30"
              }`}
            >
              <span>{v.optionValue}</span>
              <span className="text-[11px] opacity-90 font-medium">
                ({formatVnd(v.effectivePrice)})
              </span>
              {isOutOfStock && (
                <span className="text-[10px] text-destructive bg-destructive-surface px-1 py-0.5 rounded">
                  Hết
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
