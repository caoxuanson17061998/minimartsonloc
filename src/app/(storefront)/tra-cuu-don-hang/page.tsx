import React from "react";
import { OrderTrackingView } from "@/components/storefront/order-tracking-view";
import { settingsService } from "@/modules/settings/service";
import { orderService } from "@/modules/order";

export const metadata = {
  title: "Tra cứu đơn hàng | Minimart Sơn Lộc",
  description: "Kiểm tra tiến trình và thông tin đơn hàng của bạn",
};

interface OrderTrackingPageProps {
  searchParams: Promise<{
    code?: string;
    phone?: string;
  }>;
}

export default async function OrderTrackingPage({ searchParams }: OrderTrackingPageProps) {
  const params = await searchParams;
  const settings = await settingsService.getSettings().catch(() => null);

  let initialOrder = null;
  if (params.code && params.phone) {
    try {
      initialOrder = await orderService.trackGuestOrder({
        orderCode: params.code,
        phone: params.phone,
      });
    } catch {
      initialOrder = null;
    }
  }

  return (
    <div className="bg-background min-h-screen">
      <OrderTrackingView
        initialOrder={initialOrder}
        storePhone={settings?.phone || "0915142012"}
      />
    </div>
  );
}
