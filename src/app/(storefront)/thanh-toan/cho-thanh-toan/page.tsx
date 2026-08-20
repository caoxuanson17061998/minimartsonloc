import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { orderService } from "@/modules/order/order.service";
import { paymentService } from "@/modules/payment/payment.service";
import { SepayWaitingView } from "@/components/storefront/sepay-waiting-view";

export const metadata: Metadata = {
  title: "Thanh toán VietQR - Minimart Sơn Lộc",
  description: "Quét mã VietQR chuyển khoản thanh toán đơn hàng tại Minimart Sơn Lộc.",
};

export const dynamic = "force-dynamic";

export default async function SepayWaitingPage(props: {
  searchParams: Promise<{ code?: string }>;
}) {
  const searchParams = await props.searchParams;
  const code = searchParams.code;

  if (!code) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-foreground">Thiếu thông tin đơn hàng</h1>
        <p className="text-sm text-muted-foreground">
          Vui lòng kiểm tra lại đường dẫn thanh toán hoặc liên hệ hỗ trợ.
        </p>
        <Link
          href="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  const order = await orderService.getOrderByCode(code);
  if (!order) {
    notFound();
  }

  const qrData = paymentService.generateVietQr({
    code: order.code,
    total: order.total,
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-10">
      <SepayWaitingView qrData={qrData} order={order} />
    </div>
  );
}
