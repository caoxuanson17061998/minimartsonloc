import { getCurrentActor } from "@/lib/actor";
import { redirect } from "next/navigation";
import { categoryService } from "@/modules/catalog/category.service";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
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
          Thêm sản phẩm mới
        </h1>
        <p className="text-sm text-muted-foreground">
          Nhập thông tin sản phẩm, tải ảnh lên và cấu hình biến thể (nếu có).
        </p>
      </div>

      {/* Product Form */}
      <ProductForm categories={categories} />
    </div>
  );
}
