"use server";

import { cartService } from "./cart.service";
import { validateCartInputSchema } from "./schema";
import type { CartItemInput, ValidatedCart } from "./types";
import { handleActionError, type ActionResponse } from "@/shared/action-response";

export async function validateCartAction(
  items: CartItemInput[]
): Promise<ActionResponse<ValidatedCart>> {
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
    return handleActionError(error, "Không thể xác thực giỏ hàng.");
  }
}

