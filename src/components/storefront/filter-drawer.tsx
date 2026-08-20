"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { PRICE_RANGES } from "./filter-sidebar";
import type { Category } from "@prisma/client";

interface FilterDrawerProps {
  categories?: Category[];
  showCategoryFilter?: boolean;
}

export function FilterDrawer({
  categories = [],
  showCategoryFilter = false,
}: FilterDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local state for bottom sheet before applying
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);

  // Sync with searchParams on open
  useEffect(() => {
    if (isOpen) {
      setMinPrice(searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined);
      setMaxPrice(searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined);
      setInStock(searchParams.get("inStock") === "true");
      setOnSale(searchParams.get("onSale") === "true");
      setCategoryId(searchParams.get("categoryId") || undefined);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, searchParams]);

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());

    if (minPrice !== undefined) params.set("minPrice", minPrice.toString());
    else params.delete("minPrice");

    if (maxPrice !== undefined) params.set("maxPrice", maxPrice.toString());
    else params.delete("maxPrice");

    if (inStock) params.set("inStock", "true");
    else params.delete("inStock");

    if (onSale) params.set("onSale", "true");
    else params.delete("onSale");

    if (categoryId) params.set("categoryId", categoryId);
    else params.delete("categoryId");

    params.delete("page");
    setIsOpen(false);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleReset = () => {
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setInStock(false);
    setOnSale(false);
    setCategoryId(undefined);
  };

  const activeCount = [
    minPrice !== undefined || maxPrice !== undefined,
    inStock,
    onSale,
    categoryId !== undefined,
  ].filter(Boolean).length;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 bg-card border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary/40 transition-colors"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
        <span>Bộ lọc</span>
        {activeCount > 0 && (
          <span className="w-4.5 h-4.5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
            {activeCount}
          </span>
        )}
      </button>

      {/* Bottom Sheet Modal on Mobile */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-foreground/40 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setIsOpen(false)}
          />

          {/* Sheet Body */}
          <div className="relative w-full max-w-lg bg-card rounded-t-2xl shadow-2xl flex flex-col max-h-[85vh] z-10 animate-in slide-in-from-bottom duration-250">
            {/* Sheet Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <h3 className="font-bold text-base text-foreground">Bộ lọc sản phẩm</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Filters */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Category Filter */}
              {showCategoryFilter && categories.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-foreground uppercase tracking-wider">Danh mục</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setCategoryId(undefined)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-all ${
                        categoryId === undefined
                          ? "bg-primary-surface text-primary border-primary"
                          : "bg-muted/50 text-foreground border-border"
                      }`}
                    >
                      Tất cả danh mục
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setCategoryId(cat.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-all line-clamp-1 ${
                          categoryId === cat.id
                            ? "bg-primary-surface text-primary border-primary"
                            : "bg-muted/50 text-foreground border-border"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Ranges */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-foreground uppercase tracking-wider">Khoảng giá</p>
                <div className="space-y-1.5">
                  {PRICE_RANGES.map((range) => {
                    const isSelected =
                      range.key === "all"
                        ? minPrice === undefined && maxPrice === undefined
                        : minPrice === range.min && maxPrice === range.max;

                    return (
                      <button
                        key={range.key}
                        onClick={() => {
                          setMinPrice(range.min);
                          setMaxPrice(range.max);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-left border transition-all ${
                          isSelected
                            ? "bg-primary-surface text-primary border-primary"
                            : "bg-muted/40 text-foreground border-border/70"
                        }`}
                      >
                        <span>{range.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-primary" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Availability & On Sale */}
              <div className="space-y-3 pt-3 border-t border-border">
                <p className="text-xs font-bold text-foreground uppercase tracking-wider">Tình trạng</p>
                <div className="space-y-2.5">
                  <label className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-muted/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStock}
                      onChange={(e) => setInStock(e.target.checked)}
                      className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
                    />
                    <span className="text-xs font-medium text-foreground">Chỉ xem sản phẩm còn hàng</span>
                  </label>
                  <label className="flex items-center gap-3 p-2.5 rounded-xl border border-border bg-muted/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onSale}
                      onChange={(e) => setOnSale(e.target.checked)}
                      className="w-4 h-4 rounded text-primary border-border focus:ring-primary"
                    />
                    <span className="text-xs font-medium text-foreground">Đang có khuyến mãi giảm giá</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="p-4 border-t border-border bg-muted/20 grid grid-cols-2 gap-3">
              <button
                onClick={handleReset}
                className="w-full py-2.5 px-4 rounded-xl border border-border bg-card text-xs font-bold text-foreground hover:bg-muted transition-colors"
              >
                Xóa lọc
              </button>
              <button
                onClick={handleApply}
                className="w-full py-2.5 px-4 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition-colors shadow-xs"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
