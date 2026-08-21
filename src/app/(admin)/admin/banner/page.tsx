import React from "react";
import { getCurrentActor } from "@/lib/actor";
import { bannerService } from "@/modules/catalog/banner.service";
import { BannerManager } from "@/components/admin/banner-manager";

export default async function AdminBannerPage() {
  const actor = await getCurrentActor();
  const banners = await bannerService.getAllBanners(actor);

  return (
    <div className="space-y-6">
      <BannerManager banners={banners} />
    </div>
  );
}
