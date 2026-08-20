import React from "react";
import Link from "next/link";
import { Layers } from "lucide-react";
import type { Category } from "@prisma/client";

interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories = [] }: CategoryGridProps) {
  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/danh-muc/${cat.slug}`}
          className="group flex flex-col items-center text-center p-2 rounded-xl hover:bg-card hover:shadow-xs transition-all"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 rounded-2xl bg-muted/80 border border-border group-hover:border-primary/40 group-hover:scale-105 transition-all overflow-hidden flex items-center justify-center p-1 shadow-2xs">
            {cat.imageUrl ? (
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="w-full h-full object-cover rounded-xl"
                loading="lazy"
              />
            ) : (
              <Layers className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </div>
          <span className="mt-2 text-xs sm:text-xs font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-tight">
            {cat.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
