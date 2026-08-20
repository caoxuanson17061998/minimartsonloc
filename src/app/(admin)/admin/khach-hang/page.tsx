import React from "react";
import { redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { customerService } from "@/modules/customer";
import { CustomerList } from "@/components/admin/customer-list";
import type { CustomerFilterInput } from "@/modules/customer/schema";

export const metadata = {
  title: "Quản lý Khách hàng | Admin Minimart Sơn Lộc",
  description: "Danh sách khách hàng và lịch sử chi tiêu",
};

interface AdminCustomersPageProps {
  searchParams: Promise<{
    search?: string;
    sortBy?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function AdminCustomersPage({ searchParams }: AdminCustomersPageProps) {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const params = await searchParams;
  const search = params.search || "";
  const sortBy = (params.sortBy || "total_spent_desc") as CustomerFilterInput["sortBy"];
  const page = parseInt(params.page || "1", 10);
  const pageSize = parseInt(params.pageSize || "20", 10);

  const data = await customerService.getCustomerList(actor, {
    search,
    sortBy,
    page,
    pageSize,
  });

  return (
    <CustomerList
      initialCustomers={data.items}
      total={data.total}
      page={data.page}
      pageSize={data.pageSize}
      totalPages={data.totalPages}
      currentSearch={search}
      currentSort={sortBy || "total_spent_desc"}
    />
  );
}
