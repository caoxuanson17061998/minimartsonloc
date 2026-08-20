import React from "react";

export default function StorefrontHomeLoading() {
  return (
    <div className="space-y-12 animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="aspect-[16/9] sm:aspect-[21/9] md:aspect-[3/1] w-full bg-muted rounded-2xl" />

      {/* Categories Skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-48 bg-muted rounded-md" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-square bg-muted/60 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Featured Products Skeleton */}
      <div className="space-y-4">
        <div className="h-6 w-48 bg-muted rounded-md" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden space-y-3 p-3">
              <div className="aspect-square bg-muted/80 rounded-xl" />
              <div className="h-4 w-3/4 bg-muted rounded" />
              <div className="h-5 w-1/2 bg-muted rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
