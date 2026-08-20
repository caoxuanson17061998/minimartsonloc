"use client";

import React, { useState } from "react";
import { formatVND } from "@/shared/format";
import { cn } from "@/lib/utils";

interface DailyRevenueItem {
  date: string;
  label: string;
  revenue: number | null;
  orderCount: number;
}

interface DashboardRevenueChartProps {
  data: DailyRevenueItem[];
  title?: string;
  isOwner?: boolean;
}

export function DashboardRevenueChart({
  data,
  title = "Biểu đồ doanh thu theo thời gian",
  isOwner = true,
}: DashboardRevenueChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!isOwner || data.length === 0) {
    return null;
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue ?? 0), 100000);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        <span className="text-xs text-muted-foreground">
          Doanh thu chỉ tính các đơn ở trạng thái <strong className="text-success">Đã giao</strong>
        </span>
      </div>

      {/* Chart container */}
      <div className="bg-card p-4 rounded-xl border border-border">
        {/* Hover preview tooltip */}
        <div className="h-8 flex items-center justify-between text-xs mb-2">
          {hoveredIndex !== null && data[hoveredIndex] ? (
            <div className="flex items-center gap-4 bg-muted/60 px-3 py-1 rounded-md text-foreground">
              <span>Ngày: <strong className="font-semibold">{data[hoveredIndex].date}</strong></span>
              <span>Doanh thu: <strong className="text-primary font-bold">{formatVND(data[hoveredIndex].revenue ?? 0)}</strong></span>
              <span>Số đơn: <strong className="font-semibold">{data[hoveredIndex].orderCount} đơn</strong></span>
            </div>
          ) : (
            <span className="text-muted-foreground italic text-xs">Di chuột hoặc chạm vào cột để xem chi tiết</span>
          )}
        </div>

        {/* Responsive Bar Chart */}
        <div className="h-48 sm:h-56 flex items-end gap-1.5 sm:gap-3 pt-6 pb-2 border-b border-border">
          {data.map((item, idx) => {
            const rev = item.revenue ?? 0;
            const heightPercent = Math.max(Math.round((rev / maxRevenue) * 100), 4);
            const isHovered = hoveredIndex === idx;

            return (
              <div
                key={item.date}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onTouchStart={() => setHoveredIndex(idx)}
              >
                {/* Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={cn(
                    "w-full max-w-[32px] rounded-t-md transition-all duration-200",
                    rev > 0
                      ? isHovered
                        ? "bg-primary shadow-md scale-105"
                        : "bg-primary/80 group-hover:bg-primary"
                      : "bg-muted"
                  )}
                />
              </div>
            );
          })}
        </div>

        {/* X-axis labels */}
        <div className="flex justify-between items-center text-[10px] sm:text-xs text-muted-foreground pt-2">
          {data.length <= 10 ? (
            data.map((item) => (
              <span key={item.date} className="truncate text-center">
                {item.label}
              </span>
            ))
          ) : (
            <>
              <span>{data[0]?.label}</span>
              <span>{data[Math.floor(data.length / 2)]?.label}</span>
              <span>{data[data.length - 1]?.label}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
