import type { Customer, Order, OrderItem, OrderStatusHistory } from "@prisma/client";

export type { Customer, Order };

export interface CustomerFilterParams {
  search?: string;
  sortBy?: "total_spent_desc" | "orders_desc" | "created_desc";
  page?: number;
  pageSize?: number;
}

export interface CustomerListItemDTO {
  id: string;
  name: string;
  phoneNormalized: string;
  lastAddress: string | null;
  orderCount: number;
  totalSpent: number; // Only DELIVERED orders
  lastOrderDate: Date | null;
  createdAt: Date;
}

export interface CustomerDetailDTO {
  id: string;
  name: string;
  phoneNormalized: string;
  lastAddress: string | null;
  totalSpent: number;
  deliveredOrderCount: number;
  totalOrderCount: number;
  createdAt: Date;
  orders: (Order & {
    items: OrderItem[];
    statusHistories: OrderStatusHistory[];
  })[];
}
