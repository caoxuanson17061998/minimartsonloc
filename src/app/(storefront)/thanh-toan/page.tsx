import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { settingsService } from "@/modules/settings/service";
import { getCurrentActor } from "@/lib/actor";
import { customerService } from "@/modules/customer";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export const metadata: Metadata = {
  title: "Thanh toán đơn hàng - Minimart Sơn Lộc",
  description: "Xác nhận thông tin giao hàng và hoàn tất đặt hàng tại Minimart Sơn Lộc.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await settingsService.getSettings();
  const actor = await getCurrentActor();

  let initialCustomer = null;
  if (actor.isAuthenticated && actor.userId) {
    initialCustomer = await customerService.getCustomerProfile(actor.userId);
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      {/* Breadcrumb / Stepper */}
      <nav className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/gio-hang" className="hover:text-primary transition-colors">
          Giỏ hàng
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-semibold">Thanh toán</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Thanh toán đơn hàng
        </h1>
        <p className="text-xs md:text-sm text-muted-foreground mt-1">
          Vui lòng điền thông tin người nhận và chọn phương thức thanh toán.
        </p>
      </div>

      {/* Checkout Form */}
      <CheckoutForm settings={settings} initialCustomer={initialCustomer} />
    </div>
  );
}
