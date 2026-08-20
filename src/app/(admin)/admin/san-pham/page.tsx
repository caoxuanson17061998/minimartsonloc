import { getCurrentActor } from "@/lib/actor";
import { redirect } from "next/navigation";
import { productService } from "@/modules/catalog/product.service";
import { categoryService } from "@/modules/catalog/category.service";
import { ProductList } from "@/components/admin/product-list";

interface ProductPageProps {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    stockStatus?: "ALL" | "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
    isVisible?: string;
    page?: string;
  }>;
}

export default async function ProductPage({ searchParams }: ProductPageProps) {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const isVisibleVal =
    resolvedParams.isVisible === "true"
      ? true
      : resolvedParams.isVisible === "false"
      ? false
      : undefined;

  const [productsData, categories] = await Promise.all([
    productService.getProducts(actor, {
      search: resolvedParams.search,
      categoryId: resolvedParams.categoryId,
      stockStatus: resolvedParams.stockStatus,
      isVisible: isVisibleVal,
      page: resolvedParams.page ? Number(resolvedParams.page) : 1,
      pageSize: 10,
    }),
    categoryService.getAllCategories(actor),
  ]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Quản lý Sản phẩm
        </h1>
        <p className="text-sm text-muted-foreground">
          Danh sách hàng hóa, hình ảnh, giá bán và tình trạng tồn kho trên website.
        </p>
      </div>

      {/* Product List */}
      <ProductList
        initialProducts={productsData.items}
        total={productsData.total}
        page={productsData.page}
        pageSize={productsData.pageSize}
        totalPages={productsData.totalPages}
        categories={categories}
      />
    </div>
  );
}
