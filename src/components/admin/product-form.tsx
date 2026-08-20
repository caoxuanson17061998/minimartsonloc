"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ImageUploader, type UploadedImageItem } from "./image-uploader";
import { VariantEditor } from "./variant-editor";
import { createProductAction, updateProductAction } from "@/modules/catalog/product.actions";
import type { ProductWithRelations } from "@/modules/catalog/product.repository";
import type { Category } from "@prisma/client";
import type { ProductVariantInput } from "@/modules/catalog/schema";
import { AlertCircle, CheckCircle2, Loader2, ArrowLeft } from "lucide-react";

interface ProductFormProps {
  initialProduct?: ProductWithRelations | null;
  categories: Category[];
}

export function ProductForm({ initialProduct, categories }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const defaultVariant = initialProduct?.variants.find((v) => v.isDefault);
  const initialHasVariants = Boolean(
    initialProduct && (initialProduct.variants.length > 1 || !initialProduct.variants[0]?.isDefault)
  );

  // Form State
  const [name, setName] = React.useState(initialProduct?.name ?? "");
  const [categoryId, setCategoryId] = React.useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? ""
  );
  const [description, setDescription] = React.useState(initialProduct?.description ?? "");
  const [specs, setSpecs] = React.useState(initialProduct?.specs ?? "");
  const [isVisible, setIsVisible] = React.useState(initialProduct?.isVisible ?? true);

  // Single price/stock state
  const [price, setPrice] = React.useState(
    defaultVariant?.price ?? initialProduct?.minPrice ?? 100000
  );
  const [salePrice, setSalePrice] = React.useState<number | null>(
    defaultVariant?.salePrice ?? null
  );
  const [stockQty, setStockQty] = React.useState(
    defaultVariant?.stockQty ?? initialProduct?.totalStock ?? 10
  );

  // Variant state
  const [hasVariants, setHasVariants] = React.useState(initialHasVariants);
  const [variantAttributeName, setVariantAttributeName] = React.useState(
    initialProduct?.variantAttributeName ?? "Dung tích"
  );
  const [variants, setVariants] = React.useState<ProductVariantInput[]>(
    initialHasVariants && initialProduct
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          optionValue: v.optionValue ?? "",
          price: v.price,
          salePrice: v.salePrice,
          stockQty: v.stockQty,
          isDefault: false,
        }))
      : [
          { optionValue: "Loại 1", price: 100000, salePrice: null, stockQty: 10, isDefault: false },
          { optionValue: "Loại 2", price: 150000, salePrice: null, stockQty: 10, isDefault: false },
        ]
  );

  // Images state
  const [images, setImages] = React.useState<UploadedImageItem[]>(
    initialProduct
      ? initialProduct.images.map((img) => ({
          id: img.id,
          url: img.url,
          sortOrder: img.sortOrder,
        }))
      : []
  );

  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const payload = {
      name,
      categoryId,
      description: description || null,
      specs: specs || null,
      isVisible,
      variantAttributeName: hasVariants ? variantAttributeName : null,
      price: !hasVariants ? price : undefined,
      salePrice: !hasVariants ? salePrice : undefined,
      stockQty: !hasVariants ? stockQty : undefined,
      hasVariants,
      variants: hasVariants ? variants : undefined,
      images,
    };

    let result;
    if (isEditing && initialProduct) {
      result = await updateProductAction(initialProduct.id, payload);
    } else {
      result = await createProductAction(payload);
    }

    setLoading(false);

    if (result.success) {
      setSuccessMessage(
        isEditing
          ? `Đã cập nhật sản phẩm "${name}" thành công.`
          : `Đã tạo mới sản phẩm "${name}" thành công.`
      );
      setTimeout(() => {
        router.push("/admin/san-pham");
        router.refresh();
      }, 800);
    } else {
      setErrorMessage(result.error || "Không thể lưu sản phẩm.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header with Back button */}
      <div className="flex items-center justify-between">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/san-pham">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại danh sách
          </Link>
        </Button>
      </div>

      {/* Messages */}
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {successMessage && (
        <Alert className="border-success/20 bg-success-surface text-success">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (65%) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Thông tin cơ bản */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin cơ bản</CardTitle>
              <CardDescription>Tên sản phẩm, danh mục và mô tả chi tiết.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="productName">Tên sản phẩm *</Label>
                <Input
                  id="productName"
                  placeholder="ví dụ: Nồi chiên không dầu Lock&Lock 5.2L"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="productCategory">Danh mục sản phẩm *</Label>
                <Select
                  id="productCategory"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="productDescription">Mô tả sản phẩm</Label>
                <Textarea
                  id="productDescription"
                  rows={4}
                  placeholder="Giới thiệu các tính năng, công dụng của sản phẩm..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="productSpecs">Thông số kỹ thuật</Label>
                <Textarea
                  id="productSpecs"
                  rows={3}
                  placeholder="ví dụ: Dung tích: 5.2L&#10;Công suất: 1800W&#10;Chất liệu: Inox 304"
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Card: Biến thể sản phẩm (Variant Editor) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Biến thể sản phẩm</CardTitle>
              <CardDescription>
                Thiết lập nhiều lựa chọn kích cỡ, màu sắc hoặc dung tích với giá riêng.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VariantEditor
                hasVariants={hasVariants}
                onHasVariantsChange={setHasVariants}
                variantAttributeName={variantAttributeName}
                onVariantAttributeNameChange={setVariantAttributeName}
                variants={variants}
                onChange={setVariants}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column (35%) */}
        <div className="space-y-6">
          {/* Card: Hình ảnh sản phẩm (Image Uploader) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hình ảnh sản phẩm</CardTitle>
              <CardDescription>Ảnh 1:1, tối đa 5MB. Ảnh đầu tiên là ảnh đại diện.</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUploader images={images} onChange={setImages} />
            </CardContent>
          </Card>

          {/* Card: Giá & Tồn kho mặc định (Khi không dùng biến thể) */}
          {!hasVariants && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Giá & Tồn kho</CardTitle>
                <CardDescription>Áp dụng cho sản phẩm đơn không có biến thể.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productPrice">Giá bán (VNĐ) *</Label>
                  <Input
                    id="productPrice"
                    type="number"
                    min="0"
                    step="1000"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required={!hasVariants}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productSalePrice">Giá khuyến mãi (VNĐ, tùy chọn)</Label>
                  <Input
                    id="productSalePrice"
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="Nhỏ hơn giá bán"
                    value={salePrice ?? ""}
                    onChange={(e) =>
                      setSalePrice(e.target.value ? Number(e.target.value) : null)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productStock">Số lượng tồn kho *</Label>
                  <Input
                    id="productStock"
                    type="number"
                    min="0"
                    value={stockQty}
                    onChange={(e) => setStockQty(Number(e.target.value))}
                    required={!hasVariants}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Card: Trạng thái hiển thị */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Trạng thái</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm block">Hiển thị trên Storefront</span>
                  <span className="text-xs text-muted-foreground">
                    Tắt để tạm ẩn sản phẩm khỏi khách mua hàng.
                  </span>
                </div>
                <Switch checked={isVisible} onCheckedChange={setIsVisible} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 bg-card/80 backdrop-blur-md p-4 rounded-xl border border-border shadow-lg">
        <Button asChild type="button" variant="outline">
          <Link href="/admin/san-pham">Hủy</Link>
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-8 bg-primary hover:bg-primary-hover text-white font-semibold shadow-md"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Đang lưu sản phẩm...
            </>
          ) : isEditing ? (
            "Cập nhật sản phẩm"
          ) : (
            "Lưu sản phẩm"
          )}
        </Button>
      </div>
    </form>
  );
}
