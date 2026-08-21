"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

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
      <div className="inline-flex items-center h-11 rounded-lg border border-border bg-surface overflow-hidden shadow-2xs">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleDecrement}
          disabled={isAtMin}
          className="w-11 h-full rounded-none text-muted-foreground hover:text-primary hover:bg-muted/50 disabled:opacity-30"
          aria-label="Giảm số lượng"
        >
          <Minus className="w-4 h-4" />
        </Button>

        <input
          type="number"
          min={1}
          max={maxQuantity}
          value={quantity}
          onChange={handleInputChange}
          disabled={disabled}
          className="w-14 h-full text-center font-bold text-base bg-transparent text-foreground focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none p-0"
          aria-label="Số lượng sản phẩm"
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleIncrement}
          disabled={isAtMax}
          className="w-11 h-full rounded-none text-muted-foreground hover:text-primary hover:bg-muted/50 disabled:opacity-30"
          aria-label="Tăng số lượng"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

