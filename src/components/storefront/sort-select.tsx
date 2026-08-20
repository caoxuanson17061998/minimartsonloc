"use client";

import React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ArrowUpDown } from "lucide-react";

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") || "newest";

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    const val = e.target.value;
    if (val === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", val);
    }
    params.delete("page"); // Reset page to 1 on sort change
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="relative inline-flex items-center">
      <label htmlFor="sort-select" className="sr-only">
        Sắp xếp theo
      </label>
      <div className="flex items-center gap-1.5 bg-card border border-border rounded-xl px-3 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-primary/40 transition-colors">
        <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <span className="text-muted-foreground hidden sm:inline">Sắp xếp:</span>
        <select
          id="sort-select"
          value={currentSort}
          onChange={handleSortChange}
          className="bg-transparent text-foreground font-semibold text-xs focus:outline-none cursor-pointer pr-2"
        >
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="popular">Bán chạy nhất</option>
        </select>
      </div>
    </div>
  );
}
