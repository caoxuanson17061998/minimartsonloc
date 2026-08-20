"use client";

import React, { useState } from "react";
import { ImageOff, ZoomIn, X } from "lucide-react";
import type { ProductImage } from "@prisma/client";

interface PdpGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function PdpGallery({ images = [], productName }: PdpGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const displayImages = images.length > 0 ? images : [];
  const currentImage = displayImages[selectedIndex]?.url;

  return (
    <div className="space-y-3 w-full">
      {/* Main 1:1 Image */}
      <div className="relative w-full aspect-square bg-white rounded-2xl border border-border overflow-hidden flex items-center justify-center p-4 shadow-2xs group">
        {currentImage ? (
          <>
            <img
              src={currentImage}
              alt={productName}
              className="w-full h-full object-contain cursor-zoom-in group-hover:scale-102 transition-transform duration-300"
              onClick={() => setIsLightboxOpen(true)}
            />
            <button
              onClick={() => setIsLightboxOpen(true)}
              className="absolute bottom-3 right-3 w-9 h-9 rounded-xl bg-background/80 hover:bg-background text-foreground flex items-center justify-center shadow-md backdrop-blur-xs transition-opacity opacity-0 group-hover:opacity-100"
              aria-label="Phóng to ảnh"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-placeholder">
            <ImageOff className="w-12 h-12 mb-2" />
            <span className="text-xs">Chưa có ảnh sản phẩm</span>
          </div>
        )}
      </div>

      {/* Thumbnails (Only if > 1 image) */}
      {displayImages.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {displayImages.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative aspect-square rounded-xl bg-white border-2 overflow-hidden p-1 transition-all ${
                idx === selectedIndex
                  ? "border-primary shadow-xs ring-2 ring-primary/20"
                  : "border-border hover:border-muted-foreground/40 opacity-70 hover:opacity-100"
              }`}
              aria-label={`Xem ảnh ${idx + 1}`}
            >
              <img
                src={img.url}
                alt=""
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Zoom Modal */}
      {isLightboxOpen && currentImage && (
        <div className="fixed inset-0 z-50 bg-foreground/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/20 hover:bg-background/40 text-background flex items-center justify-center transition-colors"
            aria-label="Đóng"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center p-2">
            <img
              src={currentImage}
              alt={productName}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
