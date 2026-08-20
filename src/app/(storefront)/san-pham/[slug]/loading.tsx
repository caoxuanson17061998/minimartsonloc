import React from "react";

export default function ProductDetailLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-64 bg-muted rounded" />

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Gallery */}
        <div className="space-y-4">
          <div className="aspect-square w-full bg-muted/80 rounded-2xl" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-16 h-16 bg-muted rounded-lg" />
            ))}
          </div>
        </div>

        {/* Right Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="h-4 w-28 bg-muted rounded" />
            <div className="h-8 w-3/4 bg-muted rounded-lg" />
            <div className="h-10 w-44 bg-muted rounded-lg" />
          </div>

          <div className="space-y-3 pt-4 border-t border-border">
            <div className="h-4 w-32 bg-muted rounded" />
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-9 w-20 bg-muted rounded-lg" />
              ))}
            </div>
          </div>

          <div className="h-12 w-full bg-muted rounded-xl" />
        </div>
      </div>
    </div>
  );
}
