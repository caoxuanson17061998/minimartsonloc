import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { promotionService } from "@/modules/promotion/promotion.service";
import { categoryService } from "@/modules/catalog/category.service";
import { productService } from "@/modules/catalog/product.service";
import { PromotionForm } from "@/components/admin/promotion-form";

export const metadata: Metadata = {
  title: "Chỉnh sửa khuyến mãi | Minimart Sơn Lộc Admin",
  description: "Cập nhật thông tin chương trình khuyến mãi hoặc voucher",
};

interface EditPromotionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPromotionPage({ params }: EditPromotionPageProps) {
  const actor = await getCurrentActor();
  const { id } = await params;

  try {
    const [promotion, categories, productsData] = await Promise.all([
      promotionService.getPromotionById(actor, id),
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
          initialData={promotion}
          categories={simpleCategories}
          products={simpleProducts}
        />
      </div>
    );
  } catch {
    notFound();
  }
}
