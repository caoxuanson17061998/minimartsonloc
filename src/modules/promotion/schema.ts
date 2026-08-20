import { z } from "zod";

export const promotionBaseSchema = z.object({
  name: z.string().min(1, "Tên chương trình khuyến mãi không được để trống").max(200),
  discountType: z.enum(["PERCENT", "FIXED"], {
    required_error: "Vui lòng chọn loại giảm giá",
  }),
  discountValue: z
    .number({ invalid_type_error: "Mức giảm phải là một con số" })
    .int("Mức giảm phải là số nguyên")
    .min(1, "Mức giảm phải lớn hơn 0"),
  scope: z.enum(["PRODUCT", "CATEGORY", "ORDER"], {
    required_error: "Vui lòng chọn phạm vi áp dụng",
  }),
  couponCode: z
    .string()
    .trim()
    .transform((val) => (val ? val.toUpperCase() : null))
    .nullable()
    .optional(),
  minOrderValue: z
    .number()
    .int()
    .min(0, "Giá trị đơn tối thiểu không được âm")
    .nullable()
    .optional(),
  maxUses: z
    .number()
    .int()
    .min(1, "Số lượt dùng tối đa phải từ 1 trở lên")
    .nullable()
    .optional(),
  startAt: z.coerce.date({
    required_error: "Vui lòng chọn thời gian bắt đầu",
  }),
  endAt: z.coerce.date({
    required_error: "Vui lòng chọn thời gian kết thúc",
  }),
  isActive: z.boolean().default(true),
  targetProductIds: z.array(z.string()).default([]),
  targetCategoryIds: z.array(z.string()).default([]),
});

export const createPromotionSchema = promotionBaseSchema
  .refine(
    (data) => {
      if (data.discountType === "PERCENT" && data.discountValue > 100) {
        return false;
      }
      return true;
    },
    {
      message: "Giảm giá theo phần trăm không được vượt quá 100%",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      return data.endAt.getTime() > data.startAt.getTime();
    },
    {
      message: "Thời gian kết thúc phải sau thời gian bắt đầu",
      path: ["endAt"],
    }
  )
  .refine(
    (data) => {
      if (data.scope === "PRODUCT" && (!data.targetProductIds || data.targetProductIds.length === 0)) {
        return false;
      }
      return true;
    },
    {
      message: "Vui lòng chọn ít nhất một sản phẩm áp dụng",
      path: ["targetProductIds"],
    }
  )
  .refine(
    (data) => {
      if (data.scope === "CATEGORY" && (!data.targetCategoryIds || data.targetCategoryIds.length === 0)) {
        return false;
      }
      return true;
    },
    {
      message: "Vui lòng chọn ít nhất một danh mục áp dụng",
      path: ["targetCategoryIds"],
    }
  );

export const updatePromotionSchema = createPromotionSchema;

export const validateCouponSchema = z.object({
  couponCode: z.string().min(1, "Vui lòng nhập mã giảm giá").transform((val) => val.toUpperCase().trim()),
  subtotal: z.number().min(0, "Tổng tiền không hợp lệ"),
});

export const promotionFilterSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["ALL", "UPCOMING", "ACTIVE", "EXPIRED"]).default("ALL"),
  discountType: z.enum(["ALL", "PERCENT", "FIXED"]).default("ALL"),
  scope: z.enum(["ALL", "PRODUCT", "CATEGORY", "ORDER"]).default("ALL"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});

export type CreatePromotionInput = z.infer<typeof createPromotionSchema>;
export type UpdatePromotionInput = z.infer<typeof updatePromotionSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
export type PromotionFilterInput = z.infer<typeof promotionFilterSchema>;
