import { Metadata } from "next";
import { getCurrentActor } from "@/lib/actor";
import { categoryService } from "@/modules/catalog/category.service";
import { productService } from "@/modules/catalog/product.service";
import { PromotionForm } from "@/components/admin/promotion-form";

export const metadata: Metadata = {
  title: "Tạo khuyến mãi mới | Minimart Sơn Lộc Admin",
  description: "Tạo chương trình ưu đãi hoặc mã voucher giảm giá mới",
};

export default async function CreatePromotionPage() {
  const actor = await getCurrentActor();
  const [categories, productsData] = await Promise.all([
    categoryService.getAllCategories(actor),
    productService.getProducts(actor, { pageSize: 200 }),
  ]);

  const simpleCategories = categories.map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const simpleProducts = productsData.items.map((p) => ({
    id: p.id,
    name: p.name,
    categoryName: p.category.name,
  }));

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <PromotionForm
        categories={simpleCategories}
        products={simpleProducts}
      />
    </div>
  );
}
