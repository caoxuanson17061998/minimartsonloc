import React from "react";
import { getCurrentActor } from "@/lib/actor";
import { orderService } from "@/modules/order";
import { AdminOrderList } from "@/components/admin/order-list";
import { redirect } from "next/navigation";
import type { OrderFilterInput } from "@/modules/order/schema";

export const metadata = {
  title: "Quản lý Đơn hàng | Admin Minimart Sơn Lộc",
  description: "Theo dõi, xử lý và cập nhật tiến trình đơn hàng",
};

interface AdminOrdersPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function AdminOrdersPage({ searchParams }: AdminOrdersPageProps) {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const params = await searchParams;
  const status = (params.status || "ALL") as OrderFilterInput["status"];
  const search = params.search || "";
  const page = parseInt(params.page || "1", 10);
  const pageSize = parseInt(params.pageSize || "20", 10);

  const data = await orderService.getOrderList(actor, {
    status,
    search,
    page,
    pageSize,
  });

  return (
    <AdminOrderList
      initialOrders={data.items}
      statusCounts={data.statusCounts}
      currentStatus={status || "ALL"}
      searchQuery={search}
      total={data.total}
      page={data.page}
      pageSize={data.pageSize}
      totalPages={data.totalPages}
    />
  );
}
