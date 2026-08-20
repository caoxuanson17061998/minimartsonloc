import React from "react";
import Link from "next/link";
import { getCurrentActor } from "@/lib/actor";
import { bannerService } from "@/modules/catalog/banner.service";
import { BannerManager } from "@/components/admin/banner-manager";
import { ChevronRight } from "lucide-react";

export default async function AdminBannerPage() {
  const actor = await getCurrentActor();
  const banners = await bannerService.getAllBanners(actor);

  return (
    <div className="space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/admin" className="hover:underline">
          Admin
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">Quản lý Banner trang chủ</span>
      </div>

      <BannerManager banners={banners} />
    </div>
  );
}
