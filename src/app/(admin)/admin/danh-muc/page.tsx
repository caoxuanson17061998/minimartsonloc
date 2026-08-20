import { getCurrentActor } from "@/lib/actor";
import { redirect } from "next/navigation";
import { categoryService } from "@/modules/catalog/category.service";
import { CategoryManager } from "@/components/admin/category-manager";

export default async function CategoryPage() {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const categories = await categoryService.getAllCategories(actor);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Quản lý Danh mục
        </h1>
        <p className="text-sm text-muted-foreground">
          Phân loại sản phẩm thành 8 nhóm hàng gia dụng để khách hàng duyệt tìm dễ dàng.
        </p>
      </div>

      {/* Category Manager */}
      <CategoryManager initialCategories={categories} />
    </div>
  );
}
