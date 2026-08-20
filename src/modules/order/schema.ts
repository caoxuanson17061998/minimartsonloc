import { z } from "zod";
import { isValidVietnamPhone } from "@/shared/phone";

export const createOrderItemSchema = z.object({
  variantId: z.string().min(1, "variantId không được để trống"),
  quantity: z.number().int().min(1, "Số lượng phải lớn hơn hoặc bằng 1"),
});

export const createOrderSchema = z.object({
  recipientName: z
  .string()
  .trim()
  .min(2, "Họ và tên người nhận phải có ít nhất 2 ký tự")
  .max(100, "Họ và tên người nhận không được quá 100 ký tự"),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidVietnamPhone(val), {
      message: "Số điện thoại không đúng định dạng (VD: 0912345678, gồm 10 chữ số)",
    }),
  address: z
    .string()
    .trim()
    .min(5, "Địa chỉ nhận hàng phải chi tiết hơn (tối thiểu 5 ký tự)")
    .max(500, "Địa chỉ nhận hàng không được quá 500 ký tự"),
  note: z.string().trim().max(1000, "Ghi chú không được quá 1000 ký tự").optional().nullable(),
  paymentMethod: z.enum(["COD", "SEPAY"], {
    errorMap: () => ({ message: "Phương thức thanh toán không hợp lệ" }),
  }),
  items: z
    .array(createOrderItemSchema)
    .min(1, "Giỏ hàng không được để trống khi đặt hàng"),
  couponCode: z.string().trim().optional().nullable(),
  idempotencyKey: z.string().trim().optional().nullable(),
});

export const orderFilterSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED", "ALL"]).optional().default("ALL"),
  search: z.string().trim().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "Mã đơn hàng không được để trống"),
  newStatus: z.enum(["CONFIRMED", "SHIPPING", "DELIVERED", "CANCELLED"], {
    errorMap: () => ({ message: "Trạng thái đơn hàng không hợp lệ" }),
  }),
  note: z.string().trim().max(500, "Ghi chú không được quá 500 ký tự").optional().nullable(),
  cancelReason: z.string().trim().max(500, "Lý do hủy không được quá 500 ký tự").optional().nullable(),
}).refine(
  (data) => {
    if (data.newStatus === "CANCELLED" && (!data.cancelReason || data.cancelReason.trim().length === 0)) {
      return false;
    }
    return true;
  },
  {
    message: "Vui lòng nhập lý do hủy đơn hàng.",
    path: ["cancelReason"],
  }
);

export const trackOrderSchema = z.object({
  orderCode: z.string().trim().min(3, "Vui lòng nhập mã đơn hàng hợp lệ"),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidVietnamPhone(val), {
      message: "Số điện thoại không đúng định dạng",
    }),
});

export const guestCancelOrderSchema = z.object({
  orderCode: z.string().trim().min(3, "Mã đơn hàng không hợp lệ"),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidVietnamPhone(val), {
      message: "Số điện thoại không đúng định dạng",
    }),
  reason: z.string().trim().min(2, "Vui lòng nhập lý do hủy đơn (tối thiểu 2 ký tự)").max(500),
});

export type CreateOrderItemInput = z.infer<typeof createOrderItemSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderFilterInput = z.infer<typeof orderFilterSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
export type GuestCancelOrderInput = z.infer<typeof guestCancelOrderSchema>;
