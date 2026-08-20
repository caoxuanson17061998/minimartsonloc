"use server";

import { cartService } from "./cart.service";
import { validateCartInputSchema } from "./schema";
import type { CartItemInput, ValidatedCart } from "./types";

export async function validateCartAction(
  items: CartItemInput[]
): Promise<{ success: boolean; data?: ValidatedCart; error?: string }> {
  try {
    const validated = validateCartInputSchema.safeParse(items);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Dữ liệu giỏ hàng không hợp lệ.",
      };
    }

    const result = await cartService.validateCart(validated.data);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("validateCartAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể xác thực giỏ hàng.",
    };
  }
}
