import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/modules/payment/payment.service";
import { logger } from "@/lib/logger";
import { UnauthorizedError } from "@/shared/errors";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || req.headers.get("x-api-key");
    const body = await req.json();

    const result = await paymentService.processSepayWebhook(body, authHeader);

    logger.info("SePay Webhook processed successfully", {
      success: result.success,
      message: result.message,
    });

    return NextResponse.json(
      { success: result.success, message: result.message },
      { status: 200 }
    );
  } catch (error) {
    logger.error("SePay Webhook Error", error);

    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 401 }
      );
    }

    // Return 500 so SePay will retry when there is an internal database or server failure
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

