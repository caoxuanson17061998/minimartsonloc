import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { customerService } from "@/modules/customer";
import { CustomerDetailView } from "@/components/admin/customer-detail-view";

interface AdminCustomerDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: AdminCustomerDetailPageProps) {
  const { id } = await params;
  return {
    title: `Chi tiết khách hàng #${id} | Admin Minimart Sơn Lộc`,
    description: "Xem hồ sơ khách hàng và lịch sử mua hàng",
  };
}

export default async function AdminCustomerDetailPage({ params }: AdminCustomerDetailPageProps) {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const { id } = await params;
  const customer = await customerService.getCustomerDetail(actor, id).catch(() => null);

  if (!customer) {
    notFound();
  }

  return <CustomerDetailView customer={customer} />;
}
