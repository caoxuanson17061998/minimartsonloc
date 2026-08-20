import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CartView } from "@/components/storefront/cart-view";

export const metadata: Metadata = {
  title: "Giỏ hàng - Minimart Sơn Lộc",
  description: "Xem lại danh sách sản phẩm và giỏ hàng của bạn tại Minimart Sơn Lộc.",
};

export const dynamic = "force-dynamic";

export default function CartPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-semibold">Giỏ hàng</span>
      </nav>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          Giỏ hàng của bạn
        </h1>
        <p className="text-xs md:text-sm text-muted-foreground mt-1">
          Kiểm tra danh sách mặt hàng và tiến hành thanh toán đơn hàng.
        </p>
      </div>

      {/* Cart Interactive View */}
      <CartView />
    </div>
  );
}
