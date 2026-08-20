import React from "react";
import type { OrderStatus } from "@prisma/client";

interface OrderStatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

export function OrderStatusBadge({ status, className = "" }: OrderStatusBadgeProps) {
  switch (status) {
    case "PENDING":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
          Chờ xác nhận
        </span>
      );
    case "CONFIRMED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
          Đã xác nhận
        </span>
      );
    case "SHIPPING":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE] ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
          Đang giao
        </span>
      );
    case "DELIVERED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0] ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          Đã giao
        </span>
      );
    case "CANCELLED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0] ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]" />
          Đã hủy
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground ${className}`}
        >
          {status}
        </span>
      );
  }
}
