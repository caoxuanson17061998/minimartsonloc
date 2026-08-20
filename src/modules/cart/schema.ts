import { z } from "zod";

export const cartItemInputSchema = z.object({
  variantId: z.string().min(1, "variantId không được để trống"),
  quantity: z.number().int().min(1, "Số lượng phải lớn hơn hoặc bằng 1"),
});

export const validateCartInputSchema = z.array(cartItemInputSchema);

export type CartItemInputSchema = z.infer<typeof cartItemInputSchema>;
