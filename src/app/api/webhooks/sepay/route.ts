import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/modules/payment/payment.service";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || req.headers.get("x-api-key");
    const body = await req.json();

    const result = await paymentService.processSepayWebhook(body, authHeader);

    // Luôn trả về 200 OK để SePay biết đã nhận được webhook
    return NextResponse.json(
      { success: result.success, message: result.message },
      { status: 200 }
    );
  } catch (error) {
    console.error("SePay Webhook Error:", error);
    // Vẫn trả về 200 kèm error message để tránh SePay retry spam nếu là lỗi logic
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 200 }
    );
  }
}
