import React from "react";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { bannerService } from "@/modules/catalog/banner.service";
import { BannerManager } from "@/components/admin/banner-manager";

export const metadata: Metadata = {
  title: "Quản lý Banner trang chủ | Minimart Sơn Lộc Admin",
  description: "Quản lý banner quảng cáo và khuyến mãi hiển thị trên trang chủ cửa hàng",
};

export default async function AdminBannerPage() {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const banners = await bannerService.getAllBanners(actor);

  return (
    <div className="space-y-6">
      <BannerManager initialBanners={banners} />
    </div>
  );
}
