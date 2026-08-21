"use client";

import React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Category } from "@prisma/client";

interface FilterSidebarProps {
  categories?: Category[];
  showCategoryFilter?: boolean;
}

export const PRICE_RANGES = [
  { label: "Tất cả mức giá", min: undefined, max: undefined, key: "all" },
  { label: "Dưới 100.000đ", min: 0, max: 100000, key: "0-100k" },
  { label: "100.000đ - 300.000đ", min: 100000, max: 300000, key: "100k-300k" },
  { label: "300.000đ - 500.000đ", min: 300000, max: 500000, key: "300k-500k" },
  { label: "Trên 500.000đ", min: 500000, max: undefined, key: "500k-up" },
];

export function FilterSidebar({
  categories = [],
  showCategoryFilter = false,
}: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentMinPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const currentMaxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const inStockOnly = searchParams.get("inStock") === "true";
  const onSaleOnly = searchParams.get("onSale") === "true";
  const currentCategoryId = searchParams.get("categoryId") || undefined;

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined || val === "") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    params.delete("page"); // Reset page
    router.push(`${pathname}?${params.toString()}`);
  };

  const handlePriceSelect = (min?: number, max?: number) => {
    updateFilters({
      minPrice: min !== undefined ? min.toString() : null,
      maxPrice: max !== undefined ? max.toString() : null,
    });
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    // Retain search term if on search page
    const q = searchParams.get("q");
    if (q) params.set("q", q);
    router.push(`${pathname}?${params.toString()}`);
  };

  const hasActiveFilters =
    currentMinPrice !== undefined ||
    currentMaxPrice !== undefined ||
    inStockOnly ||
    onSaleOnly ||
    currentCategoryId !== undefined;

  return (
    <div className="space-y-6 bg-card p-5 rounded-2xl border border-border">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          <h3 className="font-bold text-sm text-foreground">Bộ lọc sản phẩm</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-destructive hover:bg-destructive-surface h-auto p-1"
          >
            Xóa tất cả
          </Button>
        )}
      </div>

      {/* Categories Filter (if applicable) */}
      {showCategoryFilter && categories.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-foreground uppercase tracking-wider">Danh mục</p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            <button
              onClick={() => updateFilters({ categoryId: null })}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                !currentCategoryId
                  ? "bg-primary-surface text-primary font-bold"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <span>Tất cả danh mục</span>
              {!currentCategoryId && <Check className="w-3.5 h-3.5" />}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => updateFilters({ categoryId: cat.id })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                  currentCategoryId === cat.id
                    ? "bg-primary-surface text-primary font-bold"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <span className="line-clamp-1">{cat.name}</span>
                {currentCategoryId === cat.id && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Filter */}
      <div className="space-y-3">
        <p className="text-xs font-bold text-foreground uppercase tracking-wider">Khoảng giá</p>
        <div className="space-y-1">
          {PRICE_RANGES.map((range) => {
            const isSelected =
              range.key === "all"
                ? currentMinPrice === undefined && currentMaxPrice === undefined
                : currentMinPrice === range.min && currentMaxPrice === range.max;

            return (
              <button
                key={range.key}
                onClick={() => handlePriceSelect(range.min, range.max)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                  isSelected
                    ? "bg-primary-surface text-primary font-bold"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <span>{range.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability & Offers */}
      <div className="space-y-3 pt-3 border-t border-border">
        <p className="text-xs font-bold text-foreground uppercase tracking-wider">Tình trạng</p>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => updateFilters({ inStock: e.target.checked ? "true" : null })}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>Chỉ xem sản phẩm còn hàng</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onSaleOnly}
              onChange={(e) => updateFilters({ onSale: e.target.checked ? "true" : null })}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>Đang có khuyến mãi giảm giá</span>
          </label>
        </div>
      </div>
    </div>
  );
}

export function ActiveFilterChips({
  categories = [],
}: {
  categories?: Category[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentMinPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
  const currentMaxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
  const inStockOnly = searchParams.get("inStock") === "true";
  const onSaleOnly = searchParams.get("onSale") === "true";
  const currentCategoryId = searchParams.get("categoryId") || undefined;

  const removeFilter = (key: string | string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    if (Array.isArray(key)) {
      key.forEach((k) => params.delete(k));
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const selectedCategory = categories.find((c) => c.id === currentCategoryId);
  const selectedPriceRange = PRICE_RANGES.find(
    (r) => r.min === currentMinPrice && r.max === currentMaxPrice && r.key !== "all"
  );

  const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

  if (selectedCategory) {
    chips.push({
      id: "cat",
      label: `Danh mục: ${selectedCategory.name}`,
      onRemove: () => removeFilter("categoryId"),
    });
  }

  if (selectedPriceRange) {
    chips.push({
      id: "price",
      label: selectedPriceRange.label,
      onRemove: () => removeFilter(["minPrice", "maxPrice"]),
    });
  }

  if (inStockOnly) {
    chips.push({
      id: "inStock",
      label: "Còn hàng",
      onRemove: () => removeFilter("inStock"),
    });
  }

  if (onSaleOnly) {
    chips.push({
      id: "onSale",
      label: "Đang khuyến mãi",
      onRemove: () => removeFilter("onSale"),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <span className="text-xs text-muted-foreground font-medium">Đang lọc:</span>
      {chips.map((chip) => (
        <span
          key={chip.id}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-surface text-primary border border-primary/20 text-xs font-semibold"
        >
          <span>{chip.label}</span>
          <button
            onClick={chip.onRemove}
            className="hover:text-primary-hover w-3.5 h-3.5 flex items-center justify-center rounded-full hover:bg-primary/10"
            aria-label={`Bỏ lọc ${chip.label}`}
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <button
        onClick={() => {
          const params = new URLSearchParams();
          const q = searchParams.get("q");
          if (q) params.set("q", q);
          router.push(`${pathname}?${params.toString()}`);
        }}
        className="text-xs font-semibold text-destructive hover:underline ml-1"
      >
        Xóa tất cả
      </button>
    </div>
  );
}
