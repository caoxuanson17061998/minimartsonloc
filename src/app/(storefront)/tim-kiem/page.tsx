import React from "react";
import Link from "next/link";
import { Search, Sparkles, ChevronRight } from "lucide-react";
import { productService } from "@/modules/catalog/product.service";
import { categoryService } from "@/modules/catalog/category.service";
import { ProductCard } from "@/components/storefront/product-card";
import { FilterSidebar, ActiveFilterChips } from "@/components/storefront/filter-sidebar";
import { FilterDrawer } from "@/components/storefront/filter-drawer";
import { SortSelect } from "@/components/storefront/sort-select";
import { StorefrontPagination } from "@/components/storefront/storefront-pagination";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    onSale?: string;
    categoryId?: string;
    sort?: "newest" | "price_asc" | "price_desc" | "popular";
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const page = params.page ? parseInt(params.page, 10) : 1;
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined;
  const inStockOnly = params.inStock === "true";
  const onSaleOnly = params.onSale === "true";
  const categoryId = params.categoryId;
  const sort = params.sort || "newest";

  const categories = await categoryService.getVisibleCategories();
  const searchResult = await productService.getStorefrontProducts({
    search: query,
    page,
    pageSize: 12,
    minPrice,
    maxPrice,
    inStockOnly,
    onSaleOnly,
    categoryId,
    sort,
  });
  const homepageSections = await productService.getHomepageSections();

  const { items, total, totalPages } = searchResult;
  const { bestSellers } = homepageSections;

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">Tìm kiếm</span>
        {query && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">&quot;{query}&quot;</span>
          </>
        )}
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {query ? `Kết quả tìm kiếm cho "${query}"` : "Tìm kiếm sản phẩm"}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {total > 0
              ? `Tìm thấy ${total} sản phẩm phù hợp`
              : "Không tìm thấy sản phẩm nào"}
          </p>
        </div>

        {total > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="lg:hidden">
              <FilterDrawer categories={categories} showCategoryFilter />
            </div>
            <SortSelect />
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-1">
            <FilterSidebar categories={categories} showCategoryFilter />
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3 space-y-4">
            <ActiveFilterChips categories={categories} />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <StorefrontPagination currentPage={page} totalPages={totalPages} />
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="space-y-12 py-8">
          <div className="text-center py-12 px-4 bg-card rounded-2xl border border-border max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-muted/80 flex items-center justify-center mx-auto text-muted-foreground">
              <Search className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-foreground">
                Không tìm thấy kết quả nào cho &quot;{query}&quot;
              </h2>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Kiểm tra lại lỗi chính tả hoặc cách gõ dấu tiếng Việt.</p>
                <p>• Thử tìm kiếm với từ khóa ngắn hơn hoặc tổng quát hơn (ví dụ: &quot;nồi&quot;, &quot;chảo&quot;, &quot;hộp&quot;).</p>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/san-pham"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition-colors"
              >
                Xem tất cả sản phẩm
              </Link>
            </div>
          </div>

          {/* Recommended Best Sellers */}
          {bestSellers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-bold text-foreground">
                  Gợi ý sản phẩm bán chạy cho bạn
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
                {bestSellers.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
