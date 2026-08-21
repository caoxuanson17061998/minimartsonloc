"use client";

import * as React from "react";
import Image from "next/image";
import { UploadCloud, X, ArrowLeft, ArrowRight, Loader2, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface UploadedImageItem {
  id?: string;
  url: string;
  sortOrder: number;
}

interface ImageUploaderProps {
  images: UploadedImageItem[];
  onChange: (images: UploadedImageItem[]) => void;
  maxImages?: number;
  aspectRatio?: "square" | "banner";
}

/**
 * Nén ảnh client-side bằng HTML5 Canvas
 */
async function compressImage(file: File, maxDimension = 1920, quality = 0.88): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = document.createElement("img");
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        quality
      );
    };

    img.onerror = () => reject(new Error("Lỗi khi đọc file ảnh."));
    reader.readAsDataURL(file);
  });
}

export function ImageUploader({
  images,
  onChange,
  maxImages = 8,
  aspectRatio = "square",
}: ImageUploaderProps) {
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);

    try {
      const newUploadedList: UploadedImageItem[] = [...images];

      for (let i = 0; i < files.length; i++) {
        if (newUploadedList.length >= maxImages) break;

        const file = files[i];
        if (!file.type.startsWith("image/")) continue;

        // 1. Client-side compression
        const compressedBlob = await compressImage(file);

        // 2. Request upload destination
        const presignRes = await fetch("/api/uploads/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentType: "image/jpeg",
            size: compressedBlob.size,
          }),
        });

        if (!presignRes.ok) {
          let errMessage = "Không thể cấp URL upload ảnh.";
          try {
            const errData = await presignRes.json();
            if (errData.error) errMessage = errData.error;
          } catch {}
          throw new Error(errMessage);
        }

        const presignData = await presignRes.json();

        // 3. Upload file
        const formData = new FormData();
        formData.append("file", compressedBlob, file.name);

        const uploadRes = await fetch(presignData.uploadUrl, {
          method: presignData.method || "POST",
          body: formData,
        });

        if (!uploadRes.ok) {
          let errMessage = "Lỗi khi tải file lên máy chủ lưu trữ.";
          try {
            const errData = await uploadRes.json();
            if (errData.error) errMessage = errData.error;
          } catch {}
          throw new Error(errMessage);
        }

        const uploadData = await uploadRes.json();
        const finalUrl = uploadData.publicUrl || presignData.publicUrl;

        newUploadedList.push({
          url: finalUrl,
          sortOrder: newUploadedList.length,
        });
      }

      onChange(newUploadedList);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Tải ảnh thất bại.";
      setUploadError(message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = (index: number) => {
    const updated = images
      .filter((_, i) => i !== index)
      .map((img, i) => ({ ...img, sortOrder: i }));
    onChange(updated);
  };

  const handleMove = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const reindexed = updated.map((img, i) => ({ ...img, sortOrder: i }));
    onChange(reindexed);
  };

  return (
    <div className="space-y-4">
      {/* Upload Dropzone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary-surface/30 transition-all flex flex-col items-center justify-center gap-2",
          uploading && "opacity-50 pointer-events-none"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={maxImages > 1}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2 py-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="text-sm font-medium text-muted-foreground">
              Đang nén và tải ảnh lên...
            </span>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-full bg-primary-surface flex items-center justify-center text-primary">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground block">
                Kéo thả ảnh hoặc bấm để chọn từ máy
              </span>
              <span className="text-xs text-muted-foreground block mt-0.5">
                {aspectRatio === "banner"
                  ? "Hỗ trợ JPG, PNG, WebP (Tối đa 10MB, tỷ lệ khuyến nghị 16:9 hoặc 3:1)"
                  : "Hỗ trợ JPG, PNG, WebP (Tối đa 10MB, tỷ lệ 1:1)"}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs pointer-events-none"
              >
                <Camera className="w-3.5 h-3.5 mr-1" />
                Chụp ảnh / Chọn file
              </Button>
            </div>
          </>
        )}
      </div>

      {uploadError && (
        <p className="text-xs font-semibold text-destructive">{uploadError}</p>
      )}

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div
          className={cn(
            "gap-3",
            aspectRatio === "banner"
              ? "grid grid-cols-1"
              : "grid grid-cols-2 sm:grid-cols-3"
          )}
        >
          {images.map((image, index) => (
            <div
              key={image.url + index}
              className={cn(
                "group relative rounded-lg border border-border bg-card overflow-hidden shadow-sm",
                aspectRatio === "banner"
                  ? "aspect-[16/9] sm:aspect-[2.4/1] md:aspect-[3/1] w-full"
                  : "aspect-square"
              )}
            >
              <Image
                src={image.url}
                alt={aspectRatio === "banner" ? "Hình ảnh banner" : `Ảnh sản phẩm ${index + 1}`}
                fill
                sizes={aspectRatio === "banner" ? "100vw" : "(max-width: 768px) 50vw, 33vw"}
                className="object-cover"
              />

              {/* Primary Image Badge */}
              {aspectRatio !== "banner" && (
                index === 0 ? (
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-primary text-white text-[10px] px-2 py-0.5 shadow">
                      Ảnh đại diện
                    </Badge>
                  </div>
                ) : (
                  <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                      #{index + 1}
                    </span>
                  </div>
                )
              )}

              {/* Delete Button */}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                onClick={() => handleDelete(index)}
                className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full shadow"
                title="Xóa ảnh"
              >
                <X className="w-4 h-4" />
              </Button>

              {/* Reorder Buttons */}
              <div className="absolute bottom-2 inset-x-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  disabled={index === 0}
                  onClick={() => handleMove(index, "left")}
                  className="w-7 h-7 rounded-full bg-black/60 text-white hover:bg-primary"
                  title="Di chuyển sang trái / lên trước"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  disabled={index === images.length - 1}
                  onClick={() => handleMove(index, "right")}
                  className="w-7 h-7 rounded-full bg-black/60 text-white hover:bg-primary"
                  title="Di chuyển sang phải / xuống sau"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
