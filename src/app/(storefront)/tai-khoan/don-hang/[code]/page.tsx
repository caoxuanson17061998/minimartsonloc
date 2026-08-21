import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { orderService } from "@/modules/order";
import { customerService } from "@/modules/customer";
import { OrderTrackingView } from "@/components/storefront/order-tracking-view";
import { settingsService } from "@/modules/settings/service";

interface CustomerOrderDetailPageProps {
  params: Promise<{
    code: string;
  }>;
}

export async function generateMetadata({ params }: CustomerOrderDetailPageProps) {
  const { code } = await params;
  return {
    title: `Chi tiết đơn hàng #${code} | Minimart Sơn Lộc`,
    description: "Xem chi tiết tiến trình đơn hàng của bạn",
  };
}

export default async function CustomerOrderDetailPage({ params }: CustomerOrderDetailPageProps) {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated || !actor.userId) {
    redirect("/tai-khoan/dang-nhap");
  }

  const { code } = await params;
  const order = await orderService.getOrderByCode(code);

  if (!order) {
    notFound();
  }

  // IDOR Protection: Verify ownership
  if (actor.role === "CUSTOMER") {
    const customer = await customerService.getCustomerProfile(actor.userId);
    if (!customer || order.customerId !== customer.id) {
      notFound();
    }
  }

  const settings = await settingsService.getSettings().catch(() => null);

  return (
    <div className="bg-background min-h-screen">
      <OrderTrackingView
        initialOrder={order}
        storePhone={settings?.phone || "0915142012"}
      />
    </div>
  );
}
