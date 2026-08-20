import type {
  Order,
  OrderItem,
  OrderStatusHistory,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ActorType,
} from "@prisma/client";

export type { Order, OrderItem, OrderStatusHistory, OrderStatus, PaymentMethod, PaymentStatus, ActorType };

export type OrderWithDetails = Order & {
  items: OrderItem[];
  statusHistories: (OrderStatusHistory & {
    actorUser?: {
      name: string;
    } | null;
  })[];
};

export interface OrderFilterParams {
  status?: OrderStatus | "ALL";
  search?: string;
  fromDate?: Date;
  toDate?: Date;
  page?: number;
  pageSize?: number;
}

export interface AdminOrderListItemDTO {
  id: string;
  code: string;
  recipientName: string;
  phone: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: Date;
  itemCount: number;
  firstItemName: string;
  firstItemImageUrl: string | null;
}

export interface OrderStatusCountsDTO {
  ALL: number;
  PENDING: number;
  CONFIRMED: number;
  SHIPPING: number;
  DELIVERED: number;
  CANCELLED: number;
}
