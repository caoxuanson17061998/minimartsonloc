"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, LayoutDashboard } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AdminError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Admin Error Boundary caught:", error);
  }, [error]);

  return (
    <div className="flex items-center justify-center py-20 px-4">
      <div className="max-w-md w-full text-center space-y-6 bg-card p-8 rounded-2xl border border-border shadow-sm">
        <div className="w-14 h-14 rounded-full bg-destructive-surface text-destructive flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-foreground">
            Lỗi tải dữ liệu quản trị
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Không thể tải dữ liệu trang quản trị. Xin vui lòng thử lại thao tác hoặc quay lại Dashboard.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={() => reset()}
            className="w-full sm:w-auto bg-primary text-white hover:bg-primary-hover"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Thử lại
          </Button>
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/admin">
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Về Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
