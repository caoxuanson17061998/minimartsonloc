import React from "react";
import Link from "next/link";
import { ArrowRight, Flame, Sparkles, TrendingUp } from "lucide-react";
import { productService, type StorefrontProductItem } from "@/modules/catalog/product.service";
import { BannerCarousel } from "@/components/storefront/banner-carousel";
import { CategoryGrid } from "@/components/storefront/category-grid";
import { ProductCard } from "@/components/storefront/product-card";
import type { Banner, Category } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let banners: Banner[] = [];
  let categories: Category[] = [];
  let featuredProducts: StorefrontProductItem[] = [];
  let bestSellers: StorefrontProductItem[] = [];
  let newArrivals: StorefrontProductItem[] = [];

  try {
    const data = await productService.getHomepageSections();
    banners = data.banners || [];
    categories = data.categories || [];
    featuredProducts = data.featuredProducts || [];
    bestSellers = data.bestSellers || [];
    newArrivals = data.newArrivals || [];
  } catch (err) {
    console.error("Error loading homepage sections:", err);
  }

  return (
    <div className="space-y-12">
      {/* 1. Hero Banner Carousel */}
      {banners.length > 0 && (
        <section aria-label="Khuyến mãi nổi bật">
          <BannerCarousel banners={banners} />
        </section>
      )}

      {/* 2. Category Grid */}
      {categories.length > 0 && (
        <section aria-label="Danh mục sản phẩm" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">
              Danh mục sản phẩm
            </h2>
            <Link
              href="/san-pham"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <CategoryGrid categories={categories} />
        </section>
      )}

      {/* 3. Featured Products */}
      {featuredProducts.length > 0 && (
        <section aria-label="Sản phẩm nổi bật" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                Sản phẩm nổi bật
              </h2>
            </div>
            <Link
              href="/san-pham"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Best Sellers */}
      {bestSellers.length > 0 && (
        <section aria-label="Sản phẩm bán chạy" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-accent" />
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                Bán chạy nhất
              </h2>
            </div>
            <Link
              href="/san-pham?sort=popular"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Xem thêm</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 5. New Arrivals */}
      {newArrivals.length > 0 && (
        <section aria-label="Sản phẩm mới về" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-success" />
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                Sản phẩm mới về
              </h2>
            </div>
            <Link
              href="/san-pham?sort=newest"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>Xem thêm</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 6. CTA Explore All Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-primary/10 via-primary-surface to-primary/5 border border-primary/20 p-6 md:p-10 text-center space-y-4">
        <h2 className="text-xl md:text-2xl font-bold text-foreground">
          Khám phá trọn bộ đồ gia dụng tiện ích cho gia đình bạn
        </h2>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto">
          Hàng trăm mẫu nồi chảo, thiết bị điện, hộp bảo quản và dụng cụ nhà bếp chất lượng cao với giá ưu đãi mỗi ngày.
        </p>
        <div className="pt-2">
          <Link
            href="/san-pham"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm shadow-md hover:bg-primary-hover active:scale-98 transition-all"
          >
            <span>Xem tất cả sản phẩm</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
