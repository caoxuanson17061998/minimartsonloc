import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { orderService } from "@/modules/order";
import { OrderDetailView } from "@/components/admin/order-detail-view";

interface AdminOrderDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: AdminOrderDetailPageProps) {
  const { id } = await params;
  return {
    title: `Chi tiết đơn hàng #${id} | Admin Minimart Sơn Lộc`,
    description: "Xem chi tiết và xử lý trạng thái đơn hàng",
  };
}

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const { id } = await params;
  const order = await orderService.getOrderDetail(actor, id).catch(() => null);

  if (!order) {
    notFound();
  }

  return <OrderDetailView order={order} />;
}
