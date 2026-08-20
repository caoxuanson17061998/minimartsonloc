import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/modules/payment/payment.service";

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ code: string }> }
) {
  try {
    const params = await props.params;
    const code = params.code;

    if (!code) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã đơn hàng" },
        { status: 400 }
      );
    }

    const status = await paymentService.getPaymentStatus(code);
    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không tìm thấy đơn hàng",
      },
      { status: 404 }
    );
  }
}
