"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatVND } from "@/shared/format";
import {
  toggleProductVisibilityAction,
  deleteProductAction,
} from "@/modules/catalog/product.actions";
import type { ProductWithRelations } from "@/modules/catalog/product.repository";
import type { Category } from "@prisma/client";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface ProductListProps {
  initialProducts: ProductWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Category[];
}

export function ProductList({
  initialProducts,
  total,
  page,
  pageSize,
  totalPages,
  categories,
}: ProductListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = React.useState<ProductWithRelations[]>(initialProducts);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedProduct, setSelectedProduct] = React.useState<ProductWithRelations | null>(null);

  // Search & Filter state from URL
  const [searchTerm, setSearchTerm] = React.useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = React.useState(searchParams.get("categoryId") || "ALL");
  const [selectedStock, setSelectedStock] = React.useState(searchParams.get("stockStatus") || "ALL");
  const [selectedVisibility, setSelectedVisibility] = React.useState(searchParams.get("isVisible") || "ALL");

  const [loading, setLoading] = React.useState(false);
  const [toggleLoadingId, setToggleLoadingId] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const applyFilters = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === null || v === "ALL" || v === "") {
        params.delete(k);
      } else {
        params.set(k, v);
      }
    });
    params.set("page", "1");
    router.push(`/admin/san-pham?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search: searchTerm });
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`/admin/san-pham?${params.toString()}`);
  };

  const handleToggleVisibility = async (prod: ProductWithRelations) => {
    const nextVal = !prod.isVisible;
    setToggleLoadingId(prod.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await toggleProductVisibilityAction(prod.id, nextVal);
    setToggleLoadingId(null);

    if (result.success) {
      setSuccessMessage(
        nextVal
          ? `Sản phẩm "${prod.name}" hiện đang hiển thị trên Storefront.`
          : `Sản phẩm "${prod.name}" đã được ẩn khỏi Storefront.`
      );
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể thay đổi trạng thái sản phẩm.");
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await deleteProductAction(selectedProduct.id);
    setLoading(false);
    setDeleteDialogOpen(false);

    if (result.success) {
      setSuccessMessage(`Đã xóa sản phẩm "${selectedProduct.name}".`);
      setSelectedProduct(null);
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể xóa sản phẩm.");
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Main Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Danh sách Sản phẩm ({total})
            </CardTitle>
            <CardDescription>
              Quản lý toàn bộ hàng hóa trong cửa hàng, giá bán, biến thể và số lượng tồn.
            </CardDescription>
          </div>
          <Button asChild className="bg-primary hover:bg-primary-hover text-white font-semibold">
            <Link href="/admin/san-pham/tao-moi">
              <Plus className="w-4 h-4 mr-2" />
              Thêm sản phẩm mới
            </Link>
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Input
                placeholder="Tìm theo tên sản phẩm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <Search className="w-4 h-4" />
              </Button>
            </form>

            <Select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                applyFilters({ categoryId: e.target.value });
              }}
            >
              <option value="ALL">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Select
              value={selectedStock}
              onChange={(e) => {
                setSelectedStock(e.target.value);
                applyFilters({ stockStatus: e.target.value });
              }}
            >
              <option value="ALL">Tất cả tồn kho</option>
              <option value="IN_STOCK">Còn hàng (&gt; 5)</option>
              <option value="LOW_STOCK">Sắp hết hàng (1 - 5)</option>
              <option value="OUT_OF_STOCK">Hết hàng (0)</option>
            </Select>

            <Select
              value={selectedVisibility}
              onChange={(e) => {
                setSelectedVisibility(e.target.value);
                applyFilters({
                  isVisible:
                    e.target.value === "ALL"
                      ? null
                      : e.target.value === "TRUE"
                      ? "true"
                      : "false",
                });
              }}
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="TRUE">Đang hiển thị</option>
              <option value="FALSE">Đang ẩn</option>
            </Select>
          </div>

          {/* Table / Empty State */}
          {products.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">Không tìm thấy sản phẩm nào phù hợp.</p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link href="/admin/san-pham/tao-moi">+ Thêm sản phẩm mới</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Hình ảnh</TableHead>
                      <TableHead>Tên sản phẩm</TableHead>
                      <TableHead>Danh mục</TableHead>
                      <TableHead>Giá bán</TableHead>
                      <TableHead>Tồn kho</TableHead>
                      <TableHead>Biến thể</TableHead>
                      <TableHead className="text-center">Trạng thái</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((prod) => {
                      const primaryImage = prod.images[0]?.url;
                      const hasVariants = prod.variants.length > 1 || !prod.variants[0]?.isDefault;

                      return (
                        <TableRow key={prod.id}>
                          <TableCell>
                            <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden relative">
                              {primaryImage ? (
                                <Image
                                  src={primaryImage}
                                  alt={prod.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : (
                                <ImageIcon className="w-5 h-5 text-placeholder" />
                              )}
                            </div>
                          </TableCell>

                          <TableCell>
                            <span className="font-semibold text-foreground block max-w-xs truncate">
                              {prod.name}
                            </span>
                            <span className="text-xs text-muted-foreground font-mono">
                              /{prod.slug}
                            </span>
                          </TableCell>

                          <TableCell className="text-muted-foreground">
                            {prod.category.name}
                          </TableCell>

                          <TableCell>
                            <div className="font-semibold text-foreground">
                              {formatVND(prod.minPrice)}
                            </div>
                            {prod.variants.some((v) => v.salePrice && v.salePrice > 0) && (
                              <span className="text-xs text-accent font-medium">Đang khuyến mãi</span>
                            )}
                          </TableCell>

                          <TableCell>
                            {prod.totalStock === 0 ? (
                              <Badge variant="out-of-stock">Hết hàng</Badge>
                            ) : prod.totalStock <= 5 ? (
                              <Badge variant="low-stock">
                                Sắp hết · còn {prod.totalStock}
                              </Badge>
                            ) : (
                              <Badge variant="in-stock">Còn {prod.totalStock}</Badge>
                            )}
                          </TableCell>

                          <TableCell className="text-xs text-muted-foreground">
                            {hasVariants
                              ? `${prod.variants.length} ${prod.variantAttributeName || "biến thể"}`
                              : "Mặc định"}
                          </TableCell>

                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Switch
                                checked={prod.isVisible}
                                disabled={toggleLoadingId === prod.id}
                                onCheckedChange={() => handleToggleVisibility(prod)}
                              />
                              <span className="text-xs text-muted-foreground">
                                {prod.isVisible ? "Hiện" : "Ẩn"}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="text-right space-x-1">
                            <Button asChild variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-primary hover:bg-primary-surface">
                              <Link href={`/admin/san-pham/${prod.id}`} title="Chỉnh sửa">
                                <Pencil className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive-surface"
                              onClick={() => {
                                setSelectedProduct(prod);
                                setDeleteDialogOpen(true);
                              }}
                              title="Xóa sản phẩm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-3">
                {products.map((prod) => {
                  const primaryImage = prod.images[0]?.url;
                  return (
                    <Card
                      key={prod.id}
                      className="p-4 space-y-3 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden relative shrink-0">
                          {primaryImage ? (
                            <Image
                              src={primaryImage}
                              alt={prod.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-placeholder" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-foreground text-sm block truncate">
                            {prod.name}
                          </span>
                          <span className="text-xs text-muted-foreground block">
                            {prod.category.name}
                          </span>
                          <div className="font-bold text-primary text-sm mt-1">
                            {formatVND(prod.minPrice)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-border">
                        <div>
                          {prod.totalStock === 0 ? (
                            <Badge variant="out-of-stock">Hết hàng</Badge>
                          ) : prod.totalStock <= 5 ? (
                            <Badge variant="low-stock">
                              Sắp hết · {prod.totalStock}
                            </Badge>
                          ) : (
                            <Badge variant="in-stock">Còn {prod.totalStock}</Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/san-pham/${prod.id}`}>
                              <Pencil className="w-3.5 h-3.5 mr-1" />
                              Sửa
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:bg-destructive-surface"
                            onClick={() => {
                              setSelectedProduct(prod);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-4 border-t border-border text-sm text-muted-foreground">
                <span>
                  Hiển thị {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, total)} trên tổng số {total} sản phẩm
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Trước
                  </Button>
                  <span className="font-semibold text-foreground px-2">
                    {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Sau
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa sản phẩm</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa sản phẩm{" "}
              <span className="font-bold text-foreground">&ldquo;{selectedProduct?.name}&rdquo;</span> không?
              Các đơn hàng cũ chứa sản phẩm này vẫn được bảo toàn thông tin snapshot.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteProduct}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Đang xóa...
                </>
              ) : (
                "Xác nhận xóa"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
