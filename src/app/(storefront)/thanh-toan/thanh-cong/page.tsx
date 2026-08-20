import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { orderService } from "@/modules/order/order.service";
import { settingsService } from "@/modules/settings/service";
import { OrderSuccessView } from "@/components/storefront/order-success-view";

export const metadata: Metadata = {
  title: "Đặt hàng thành công - Minimart Sơn Lộc",
  description: "Xác nhận đơn hàng đã được tiếp nhận tại Minimart Sơn Lộc.",
};

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage(props: {
  searchParams: Promise<{ code?: string }>;
}) {
  const searchParams = await props.searchParams;
  const code = searchParams.code;

  if (!code) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <h1 className="text-xl font-bold text-foreground">Không tìm thấy mã đơn hàng</h1>
        <p className="text-sm text-muted-foreground">
          Vui lòng kiểm tra lại đường dẫn hoặc truy cập trang Tra cứu đơn hàng.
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

  const [order, settings] = await Promise.all([
    orderService.getOrderByCode(code),
    settingsService.getSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-10">
      <OrderSuccessView order={order} storePhone={settings?.phone} />
    </div>
  );
}
