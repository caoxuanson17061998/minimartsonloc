import React from "react";
import { redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { customerService } from "@/modules/customer";
import { CustomerAccountView } from "@/components/storefront/customer-account-view";

export const metadata = {
  title: "Tài khoản & Lịch sử đơn hàng | Minimart Sơn Lộc",
  description: "Quản lý thông tin tài khoản và xem toàn bộ lịch sử đơn hàng của bạn",
};

export default async function CustomerAccountPage() {
  const actor = await getCurrentActor();
  if (!actor.isAuthenticated || !actor.userId) {
    redirect("/tai-khoan/dang-nhap");
  }

  if (actor.role === "OWNER" || actor.role === "STAFF") {
    redirect("/admin");
  }

  const customer = await customerService.getCustomerProfile(actor.userId);
  if (!customer) {
    redirect("/tai-khoan/dang-nhap");
  }

  return (
    <div className="bg-background min-h-screen">
      <CustomerAccountView customer={customer} />
    </div>
  );
}
