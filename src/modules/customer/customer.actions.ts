"use server";

import { customerService } from "./customer.service";
import { getCurrentActor } from "@/lib/actor";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  registerCustomerSchema,
  updateCustomerProfileSchema,
  type RegisterCustomerInput,
  type UpdateCustomerProfileInput,
} from "./schema";

export async function registerCustomerAction(
  input: RegisterCustomerInput
): Promise<{ success: boolean; data?: { userId: string; name: string }; error?: string }> {
  try {
    const headersList = await headers();
    const clientIp = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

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
    console.error("registerCustomerAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể đăng ký tài khoản.",
    };
  }
}

export async function updateCustomerProfileAction(
  input: UpdateCustomerProfileInput
): Promise<{ success: boolean; error?: string }> {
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
    console.error("updateCustomerProfileAction error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Không thể cập nhật hồ sơ.",
    };
  }
}
