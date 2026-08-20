import { Metadata } from "next";
import { getCurrentActor } from "@/lib/actor";
import { promotionService } from "@/modules/promotion/promotion.service";
import { PromotionList } from "@/components/admin/promotion-list";

export const metadata: Metadata = {
  title: "Quản lý khuyến mãi | Minimart Sơn Lộc Admin",
  description: "Quản lý chương trình khuyến mãi, voucher giảm giá của cửa hàng",
};

export default async function PromotionsPage() {
  const actor = await getCurrentActor();
  const [promotionsData, stats] = await Promise.all([
    promotionService.getPromotionList(actor, { pageSize: 100 }),
    promotionService.getPromotionStats(actor),
  ]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <PromotionList
        initialItems={promotionsData.items}
        initialStats={stats}
      />
    </div>
  );
}
