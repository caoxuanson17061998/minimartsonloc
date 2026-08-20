import React from "react";
import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";
import { productService } from "@/modules/catalog/product.service";
import { categoryService } from "@/modules/catalog/category.service";
import { ProductCard } from "@/components/storefront/product-card";
import { FilterSidebar, ActiveFilterChips } from "@/components/storefront/filter-sidebar";
import { FilterDrawer } from "@/components/storefront/filter-drawer";
import { SortSelect } from "@/components/storefront/sort-select";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    onSale?: string;
    categoryId?: string;
    sort?: "newest" | "price_asc" | "price_desc" | "popular";
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = params.page ? parseInt(params.page, 10) : 1;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;
  const inStockOnly = params.inStock === "true";
  const onSaleOnly = params.onSale === "true";
  const categoryId = params.categoryId;
  const sort = params.sort || "newest";

  const categories = await categoryService.getVisibleCategories();
  const { items, total, totalPages } = await productService.getStorefrontProducts({
    page,
    pageSize: 12,
    minPrice,
    maxPrice,
    inStockOnly,
    onSaleOnly,
    categoryId,
    sort,
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">Tất cả sản phẩm</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tất cả sản phẩm</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Tìm thấy {total} sản phẩm đồ gia dụng chất lượng cao
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="lg:hidden">
            <FilterDrawer categories={categories} showCategoryFilter />
          </div>
          <SortSelect />
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-1">
          <FilterSidebar categories={categories} showCategoryFilter />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-3 space-y-4">
          <ActiveFilterChips categories={categories} />

          {items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <StorefrontPagination currentPage={page} totalPages={totalPages} />
            </>
          ) : (
            <div className="text-center py-16 px-4 bg-card rounded-2xl border border-border space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <PackageSearch className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">
                  Không tìm thấy sản phẩm nào
                </h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Không có sản phẩm nào phù hợp với bộ lọc đã chọn. Vui lòng thử bỏ bớt bộ lọc hoặc chọn danh mục khác.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/san-pham"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition-colors"
                >
                  Xóa tất cả bộ lọc
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
