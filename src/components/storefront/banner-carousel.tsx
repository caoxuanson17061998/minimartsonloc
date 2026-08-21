"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BannerItem } from "@/modules/catalog/types";

interface BannerCarouselProps {
  banners: BannerItem[];
}

export function BannerCarousel({ banners = [] }: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners || banners.length === 0) {
    return null;
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-xs bg-muted/40 border border-border group">
      {/* Responsive Aspect Ratio: 16:9 on mobile, ~2.5:1 on tablet, ~3.2:1 on desktop */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[2.4/1] md:aspect-[3/1] lg:aspect-[3.2/1] min-h-[170px] sm:min-h-[220px] md:min-h-[280px] overflow-hidden">
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;
          const hasError = failedImages[banner.id || banner.imageUrl];

          const content = (
            <div className="relative w-full h-full flex items-center justify-center bg-muted/30">
              {banner.imageUrl && !hasError ? (
                <Image
                  src={banner.imageUrl}
                  alt={banner.title || "Banner khuyến mãi"}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1200px"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [banner.id || banner.imageUrl]: true,
                    }))
                  }
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-muted/60 text-muted-foreground p-6 text-center">
                  <ImageOff className="w-10 h-10 mb-2 opacity-50" />
                  <span className="text-xs sm:text-sm font-medium">
                    {banner.title || "Hình ảnh banner không khả dụng"}
                  </span>
                </div>
              )}

              {/* Optional Title Overlay on Dark Gradient for accessibility */}
              {banner.title && !hasError && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-4 sm:p-6 text-white pointer-events-none">
                  <p className="text-xs sm:text-sm md:text-base font-semibold drop-shadow-md line-clamp-1 max-w-2xl">
                    {banner.title}
                  </p>
                </div>
              )}
            </div>
          );

          return (
            <div
              key={banner.id || index}
              className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                isActive
                  ? "opacity-100 pointer-events-auto z-10"
                  : "opacity-0 pointer-events-none z-0"
              }`}
            >
              {banner.linkUrl ? (
                <Link href={banner.linkUrl} className="block w-full h-full">
                  {content}
                </Link>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation Controls (Shown if more than 1 banner) */}
      {banners.length > 1 && (
        <>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity z-20"
            aria-label="Banner trước"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity z-20"
            aria-label="Banner tiếp theo"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? "w-6 bg-primary shadow-xs"
                    : "w-2 bg-white/70 hover:bg-white backdrop-blur-xs shadow-xs"
                }`}
                aria-label={`Chuyển sang banner ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
