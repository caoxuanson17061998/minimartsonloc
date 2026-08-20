import React from "react";

export default function ProductsListLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex justify-between items-center">
        <div className="h-7 w-44 bg-muted rounded-md" />
        <div className="h-9 w-36 bg-muted rounded-lg" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden space-y-3 p-3">
            <div className="aspect-square bg-muted/80 rounded-xl" />
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-5 w-1/2 bg-muted rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
