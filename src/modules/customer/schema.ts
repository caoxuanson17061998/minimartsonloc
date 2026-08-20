import { z } from "zod";
import { isValidVietnamPhone } from "@/shared/phone";

export const customerFilterSchema = z.object({
  search: z.string().trim().optional(),
  sortBy: z.enum(["total_spent_desc", "orders_desc", "created_desc"]).optional().default("total_spent_desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const registerCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Họ và tên phải có ít nhất 2 ký tự")
    .max(100, "Họ và tên không được vượt quá 100 ký tự"),
  phone: z
    .string()
    .trim()
    .refine((val) => isValidVietnamPhone(val), {
      message: "Số điện thoại không đúng định dạng Việt Nam (VD: 0912345678)",
    }),
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .max(100, "Mật khẩu không được vượt quá 100 ký tự"),
  address: z.string().trim().max(500, "Địa chỉ không được quá 500 ký tự").optional().nullable(),
});

export const updateCustomerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Họ và tên phải có ít nhất 2 ký tự")
    .max(100, "Họ và tên không được vượt quá 100 ký tự"),
  address: z.string().trim().max(500, "Địa chỉ không được quá 500 ký tự").optional().nullable(),
});

export type CustomerFilterInput = z.infer<typeof customerFilterSchema>;
export type RegisterCustomerInput = z.infer<typeof registerCustomerSchema>;
export type UpdateCustomerProfileInput = z.infer<typeof updateCustomerProfileSchema>;
