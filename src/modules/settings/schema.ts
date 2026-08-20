import { z } from "zod";

export const storeSettingsSchema = z
  .object({
    storeName: z.string().min(1, "Tên cửa hàng không được để trống"),
    logoUrl: z.string().url("Đường dẫn logo không hợp lệ").optional().nullable().or(z.literal("")),
    phone: z.string().min(8, "Số điện thoại không hợp lệ"),
    address: z.string().min(5, "Địa chỉ cửa hàng không được để trống"),
    openingHours: z.string().min(1, "Giờ mở cửa không được để trống"),
    shippingFee: z.coerce.number().int().min(0, "Phí ship không được âm"),
    freeShippingThreshold: z.coerce.number().int().min(0, "Ngưỡng miễn phí ship không được âm"),
    lowStockThreshold: z.coerce.number().int().min(1, "Ngưỡng cảnh báo tồn kho tối thiểu là 1"),
    codEnabled: z.boolean().default(true),
    sepayEnabled: z.boolean().default(true),
    shippingPolicy: z.string().optional().nullable(),
    returnPolicy: z.string().optional().nullable(),
  })
  .refine((data) => data.codEnabled || data.sepayEnabled, {
    message: "Ít nhất một phương thức thanh toán (COD hoặc SePay) phải được bật.",
    path: ["codEnabled"],
  });

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;

export const createStaffSchema = z.object({
  name: z.string().min(2, "Họ tên nhân viên tối thiểu 2 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  phone: z.string().optional().nullable(),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
