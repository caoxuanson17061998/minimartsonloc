"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface StorefrontPaginationProps {
  currentPage: number;
  totalPages: number;
}

export function StorefrontPagination({
  currentPage,
  totalPages,
}: StorefrontPaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const createPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    return `${pathname}?${params.toString()}`;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-1.5 pt-8">
      {/* Previous Button */}
      {currentPage > 1 ? (
        <Link
          href={createPageUrl(currentPage - 1)}
          className="w-9 h-9 rounded-xl border border-border bg-card flex items-center justify-center text-foreground hover:border-primary/40 hover:bg-primary-surface transition-colors shadow-2xs"
          aria-label="Trang trước"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span className="w-9 h-9 rounded-xl border border-border/50 bg-muted/40 flex items-center justify-center text-muted-foreground/40 cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" />
        </span>
      )}

      {/* Page Numbers */}
      {pages.map((p) => {
        const isCurrent = p === currentPage;
        return isCurrent ? (
          <span
            key={p}
            className="w-9 h-9 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center shadow-xs"
            aria-current="page"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={createPageUrl(p)}
            className="w-9 h-9 rounded-xl border border-border bg-card font-semibold text-xs flex items-center justify-center text-foreground hover:border-primary/40 hover:bg-primary-surface transition-colors shadow-2xs"
          >
            {p}
          </Link>
        );
      })}

      {/* Next Button */}
      {currentPage < totalPages ? (
        <Link
          href={createPageUrl(currentPage + 1)}
          className="w-9 h-9 rounded-xl border border-border bg-card flex items-center justify-center text-foreground hover:border-primary/40 hover:bg-primary-surface transition-colors shadow-2xs"
          aria-label="Trang tiếp theo"
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="w-9 h-9 rounded-xl border border-border/50 bg-muted/40 flex items-center justify-center text-muted-foreground/40 cursor-not-allowed">
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </div>
  );
}
