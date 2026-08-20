"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

interface PdpQuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
}

export function PdpQuantitySelector({
  quantity,
  maxQuantity,
  onChange,
  disabled = false,
}: PdpQuantitySelectorProps) {
  const handleDecrement = () => {
    if (quantity > 1) {
      onChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < maxQuantity) {
      onChange(quantity + 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 1) {
      onChange(1);
    } else if (val > maxQuantity) {
      onChange(maxQuantity);
    } else {
      onChange(val);
    }
  };

  const isAtMin = quantity <= 1 || disabled;
  const isAtMax = quantity >= maxQuantity || disabled;

  return (
    <div className="space-y-2">
      <span className="text-xs font-bold text-foreground uppercase tracking-wider block">
        Số lượng:
      </span>
      <div className="inline-flex items-center rounded-xl border border-border bg-card p-1 shadow-2xs">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={isAtMin}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-foreground hover:bg-muted active:bg-muted/80 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Giảm số lượng"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="number"
          min={1}
          max={maxQuantity}
          value={quantity}
          onChange={handleInputChange}
          disabled={disabled}
          className="w-14 text-center font-bold text-sm bg-transparent text-foreground focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          aria-label="Số lượng sản phẩm"
        />

        <button
          type="button"
          onClick={handleIncrement}
          disabled={isAtMax}
          className="w-10 h-10 rounded-lg flex items-center justify-center text-foreground hover:bg-muted active:bg-muted/80 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Tăng số lượng"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
