import React from "react";
import type { OrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

interface OrderStatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

export function OrderStatusBadge({ status, className = "" }: OrderStatusBadgeProps) {
  switch (status) {
    case "PENDING":
      return (
        <Badge variant="pending" className={`gap-1.5 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
          Chờ xác nhận
        </Badge>
      );
    case "CONFIRMED":
      return (
        <Badge variant="confirmed" className={`gap-1.5 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
          Đã xác nhận
        </Badge>
      );
    case "SHIPPING":
      return (
        <Badge variant="shipping" className={`gap-1.5 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
          Đang giao
        </Badge>
      );
    case "DELIVERED":
      return (
        <Badge variant="delivered" className={`gap-1.5 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          Đã giao
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge variant="cancelled" className={`gap-1.5 ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]" />
          Đã hủy
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className={className}>
          {status}
        </Badge>
      );
  }
}

