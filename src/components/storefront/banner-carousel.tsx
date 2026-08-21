"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Banner } from "@prisma/client";

interface BannerCarouselProps {
  banners: Banner[];
}

export function BannerCarousel({ banners = [] }: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners || banners.length === 0 || !banners[currentIndex]) {
    return null;
  }

  const current = banners[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-xs bg-muted border border-border group">
      {/* 16:9 on Mobile, ~3:1 on Desktop */}
      <div className="relative w-full aspect-16/9 md:aspect-3/1 overflow-hidden">
        {current.linkUrl ? (
          <Link href={current.linkUrl} className="block w-full h-full">
            <img
              src={current.imageUrl}
              alt={current.title || "Banner khuyến mãi"}
              className="w-full h-full object-cover transition-all duration-500"
            />
          </Link>
        ) : (
          <img
            src={current.imageUrl}
            alt={current.title || "Banner khuyến mãi"}
            className="w-full h-full object-cover transition-all duration-500"
          />
        )}
      </div>

      {/* Navigation Controls (Shown if more than 1 banner) */}
      {banners.length > 1 && (
        <>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Banner trước"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Banner tiếp theo"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-y-1/2 flex items-center gap-1.5 z-10">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex ? "w-6 bg-primary" : "w-2 bg-background/70 hover:bg-background"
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
