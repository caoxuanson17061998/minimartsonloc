"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  const isChunkLoadError =
    error.name === "ChunkLoadError" ||
    error.message?.includes("Loading chunk") ||
    error.message?.includes("ChunkLoadError");

  useEffect(() => {
    // Log client error to console or monitoring
    console.error("Global Error Boundary caught:", error);
  }, [error]);

  const handleRetry = () => {
    if (isChunkLoadError) {
      window.location.reload();
    } else {
      reset();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-card p-8 rounded-2xl border border-border shadow-sm">
        <div className="w-14 h-14 rounded-full bg-destructive-surface text-destructive flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-foreground">
            {isChunkLoadError ? "Phiên bản trang web đã cập nhật" : "Đã có sự cố xảy ra"}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {isChunkLoadError
              ? "Ứng dụng vừa có bản cập nhật mới. Vui lòng bấm tải lại trang để tiếp tục."
              : "Hệ thống tạm thời gặp trục trặc khi tải trang. Xin vui lòng thử lại hoặc quay về trang chủ."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={handleRetry}
            className="w-full sm:w-auto bg-primary text-white hover:bg-primary-hover"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {isChunkLoadError ? "Tải lại trang" : "Thử lại"}
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Về trang chủ
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
