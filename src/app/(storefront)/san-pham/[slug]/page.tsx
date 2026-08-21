import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FileText, Layers, Sparkles } from "lucide-react";
import { productService } from "@/modules/catalog/product.service";
import { PdpGallery } from "@/components/storefront/pdp-gallery";
import { PdpInteractive } from "@/components/storefront/pdp-interactive";
import { ProductCard } from "@/components/storefront/product-card";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;

  const product = await productService.getStorefrontProductBySlug(slug).catch(() => null);

  if (!product || !product.isVisible) {
    notFound();
  }

  const relatedProducts = await productService.getRelatedProducts(
    product.id,
    product.categoryId,
    4
  );

  return (
    <div className="space-y-12 pb-28 md:pb-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {product.category && (
          <>
            <Link
              href={`/danh-muc/${product.category.slug}`}
              className="hover:text-primary transition-colors"
            >
              {product.category.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
      </nav>

      {/* Main PDP Section (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Left: Gallery (Sticky on desktop below header) */}
        <div className="w-full md:sticky md:top-24">
          <PdpGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Interactive Configuration & Action */}
        <div className="w-full">
          <PdpInteractive product={product} />
        </div>
      </div>

      {/* Information Tabs / Details */}
      <div className="bg-card rounded-2xl border border-border p-6 md:p-8 space-y-8">
        {/* Section 1: Product Description */}
        <div id="mo-ta-san-pham" className="space-y-3 scroll-mt-24">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <FileText className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Mô tả sản phẩm</h2>
          </div>
          <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
            {product.description || "Đang cập nhật thông tin chi tiết cho sản phẩm này."}
          </div>
        </div>

        {/* Section 2: Technical Specifications */}
        {product.specs && (
          <div id="thong-so-ky-thuat" className="space-y-3 pt-4 border-t border-border scroll-mt-24">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">Thông số kỹ thuật</h2>
            </div>
            <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line bg-muted/30 p-4 rounded-xl border border-border/60">
              {product.specs}
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section aria-label="Sản phẩm cùng danh mục" className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg sm:text-xl font-bold text-foreground">
                Sản phẩm cùng danh mục
              </h2>
            </div>
            {product.category && (
              <Link
                href={`/danh-muc/${product.category.slug}`}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Xem thêm trong {product.category.name} &rarr;
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
