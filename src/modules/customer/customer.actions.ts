"use server";

import { customerService } from "./customer.service";
import { getCurrentActor } from "@/lib/actor";
import { revalidatePath } from "next/cache";
import { getClientIp } from "@/lib/client-ip";
import { checkRateLimit } from "@/lib/rate-limit";
import { handleActionError, type ActionResponse } from "@/shared/action-response";
import {
  registerCustomerSchema,
  updateCustomerProfileSchema,
  type RegisterCustomerInput,
  type UpdateCustomerProfileInput,
} from "./schema";

export async function registerCustomerAction(
  input: RegisterCustomerInput
): Promise<ActionResponse<{ userId: string; name: string }>> {
  try {
    const clientIp = await getClientIp();

    const rateLimitRes = checkRateLimit(`register_${clientIp}`, {
      limit: 5,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      return {
        success: false,
        error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.",
      };
    }

    const validated = registerCustomerSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Thông tin đăng ký không hợp lệ.",
      };
    }

    const result = await customerService.registerCustomer(validated.data);
    revalidatePath("/admin/khach-hang");
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return handleActionError(error, "Không thể đăng ký tài khoản.");
  }
}

export async function updateCustomerProfileAction(
  input: UpdateCustomerProfileInput
): Promise<ActionResponse<void>> {
  try {
    const actor = await getCurrentActor();
    if (!actor.isAuthenticated || !actor.userId) {
      return {
        success: false,
        error: "Vui lòng đăng nhập để cập nhật thông tin.",
      };
    }

    const validated = updateCustomerProfileSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Dữ liệu không hợp lệ.",
      };
    }

    await customerService.updateCustomerProfile(actor.userId, validated.data);
    revalidatePath("/tai-khoan");
    revalidatePath("/admin/khach-hang");
    return {
      success: true,
    };
  } catch (error) {
    return handleActionError(error, "Không thể cập nhật hồ sơ.");
  }
}

