import { Metadata } from "next";
import { getCurrentActor } from "@/lib/actor";
import { inventoryService } from "@/modules/inventory/inventory.service";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = {
  title: "Quản lý tồn kho | Minimart Sơn Lộc Admin",
  description: "Theo dõi và cập nhật số lượng tồn kho theo sản phẩm và biến thể",
};

export default async function InventoryPage() {
  const actor = await getCurrentActor();
  const [inventoryData, summaryData] = await Promise.all([
    inventoryService.getInventoryList(actor, { pageSize: 100 }),
    inventoryService.getInventorySummary(actor),
  ]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý tồn kho</h1>
          <p className="text-sm text-slate-500 mt-1">
            Kiểm tra và cập nhật nhanh số lượng tồn thực tế của các mặt hàng
          </p>
        </div>
      </div>

      {/* Component quản lý tồn kho */}
      <InventoryManager
        initialItems={inventoryData.items}
        initialStats={summaryData}
        lowStockThreshold={summaryData.lowStockThreshold}
      />
    </div>
  );
}
