import { getCurrentActor } from "@/lib/actor";
import { redirect, notFound } from "next/navigation";
import { productService } from "@/modules/catalog/product.service";
import { categoryService } from "@/modules/catalog/category.service";
import { ProductForm } from "@/components/admin/product-form";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const { id } = await params;

  try {
    const [product, categories] = await Promise.all([
      productService.getProductById(id),
      categoryService.getAllCategories(actor),
    ]);

    return (
      <div className="space-y-6">
        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Chỉnh sửa sản phẩm
          </h1>
          <p className="text-sm text-muted-foreground">
            Cập nhật thông tin, hình ảnh, giá và số lượng tồn kho của sản phẩm.
          </p>
        </div>

        {/* Product Form */}
        <ProductForm initialProduct={product} categories={categories} />
      </div>
    );
  } catch {
    notFound();
  }
}
