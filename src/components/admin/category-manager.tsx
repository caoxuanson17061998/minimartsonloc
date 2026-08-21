"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import {
  createCategoryAction,
  updateCategoryAction,
  toggleCategoryVisibilityAction,
  deleteCategoryAction,
} from "@/modules/catalog/category.actions";
import type { CategoryWithProductCount } from "@/modules/catalog/category.repository";
import {
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  FolderTree,
  Image as ImageIcon,
  Info,
} from "lucide-react";
import Image from "next/image";

interface CategoryManagerProps {
  initialCategories: CategoryWithProductCount[];
}

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const router = useRouter();
  const [categories, setCategories] = React.useState<CategoryWithProductCount[]>(initialCategories);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<CategoryWithProductCount | null>(null);
  const [selectedForDelete, setSelectedForDelete] = React.useState<CategoryWithProductCount | null>(null);

  const [formValues, setFormValues] = React.useState({
    name: "",
    slug: "",
    imageUrl: "",
    sortOrder: 0,
    isVisible: true,
  });

  const [loading, setLoading] = React.useState(false);
  const [toggleLoadingId, setToggleLoadingId] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormValues({
      name: "",
      slug: "",
      imageUrl: "",
      sortOrder: categories.length + 1,
      isVisible: true,
    });
    setErrorMessage(null);
    setModalOpen(true);
  };

  const openEditModal = (cat: CategoryWithProductCount) => {
    setEditingCategory(cat);
    setFormValues({
      name: cat.name,
      slug: cat.slug,
      imageUrl: cat.imageUrl ?? "",
      sortOrder: cat.sortOrder,
      isVisible: cat.isVisible,
    });
    setErrorMessage(null);
    setModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    let result;
    if (editingCategory) {
      result = await updateCategoryAction(editingCategory.id, formValues);
    } else {
      result = await createCategoryAction(formValues);
    }

    setLoading(false);

    if (result.success) {
      setSuccessMessage(
        editingCategory
          ? `Đã cập nhật danh mục "${formValues.name}".`
          : `Đã tạo mới danh mục "${formValues.name}".`
      );
      setModalOpen(false);
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể lưu danh mục.");
    }
  };

  const handleToggleVisibility = async (cat: CategoryWithProductCount) => {
    const nextVal = !cat.isVisible;
    setToggleLoadingId(cat.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await toggleCategoryVisibilityAction(cat.id, nextVal);
    setToggleLoadingId(null);

    if (result.success) {
      setSuccessMessage(
        nextVal
          ? `Danh mục "${cat.name}" hiện đang hiển thị trên Storefront.`
          : `Danh mục "${cat.name}" đã được ẩn khỏi Storefront.`
      );
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể thay đổi trạng thái hiển thị.");
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedForDelete) return;
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await deleteCategoryAction(selectedForDelete.id);
    setLoading(false);
    setDeleteDialogOpen(false);

    if (result.success) {
      setSuccessMessage(`Đã xóa danh mục "${selectedForDelete.name}".`);
      setSelectedForDelete(null);
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể xóa danh mục.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Messages */}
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
              <FolderTree className="w-5 h-5 text-primary" />
              Danh sách Nhóm hàng ({categories.length})
            </CardTitle>
            <CardDescription>
              Quản lý danh mục đồ gia dụng, đổi thứ tự hiển thị và toggle ẩn/hiện.
            </CardDescription>
          </div>
          <Button
            onClick={openCreateModal}
            className="bg-primary hover:bg-primary-hover text-white font-semibold"
          >
            <Plus className="w-4 h-4 mr-2" />
            Thêm danh mục mới
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Info Alert */}
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-info-surface border border-info/20 text-xs text-info">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              Lưu ý: Không thể xóa danh mục đang có sản phẩm. Hãy chuyển các sản phẩm sang danh mục khác trước khi xóa.
            </span>
          </div>

          {categories.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">Chưa có danh mục nào.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={openCreateModal}>
                + Thêm danh mục đầu tiên
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16 text-center">Thứ tự</TableHead>
                      <TableHead className="w-20">Hình ảnh</TableHead>
                      <TableHead>Tên danh mục</TableHead>
                      <TableHead>Đường dẫn (Slug)</TableHead>
                      <TableHead className="text-center">Số sản phẩm</TableHead>
                      <TableHead className="text-center">Trạng thái</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="text-center font-bold text-muted-foreground">
                          {cat.sortOrder}
                        </TableCell>
                        <TableCell>
                          <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden relative">
                            {cat.imageUrl ? (
                              <Image
                                src={cat.imageUrl}
                                alt={cat.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-placeholder" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {cat.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs font-mono">
                          {cat.slug}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground">
                            {cat._count.products} SP
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Switch
                              checked={cat.isVisible}
                              disabled={toggleLoadingId === cat.id}
                              onCheckedChange={() => handleToggleVisibility(cat)}
                            />
                            <span className="text-xs text-muted-foreground">
                              {cat.isVisible ? "Hiện" : "Ẩn"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right space-x-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditModal(cat)}
                            title="Chỉnh sửa"
                            className="text-muted-foreground hover:text-primary hover:bg-primary-surface"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive-surface"
                            onClick={() => {
                              setSelectedForDelete(cat);
                              setDeleteDialogOpen(true);
                            }}
                            title="Xóa danh mục"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-3">
                {categories.map((cat) => (
                  <Card
                    key={cat.id}
                    className="p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden relative shrink-0">
                        {cat.imageUrl ? (
                          <Image
                            src={cat.imageUrl}
                            alt={cat.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-placeholder" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-foreground text-sm truncate">
                            {cat.name}
                          </span>
                          <span className="text-xs text-muted-foreground shrink-0">
                            #{cat.sortOrder}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono truncate">
                          /{cat.slug}
                        </p>
                        <p className="text-xs text-primary font-medium mt-0.5">
                          {cat._count.products} sản phẩm
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={cat.isVisible}
                          disabled={toggleLoadingId === cat.id}
                          onCheckedChange={() => handleToggleVisibility(cat)}
                        />
                        <span className="text-xs text-muted-foreground">
                          {cat.isVisible ? "Đang hiện" : "Đang ẩn"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(cat)}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:bg-destructive-surface"
                          onClick={() => {
                            setSelectedForDelete(cat);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Category Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Chỉnh sửa danh mục" : "Tạo danh mục sản phẩm mới"}
            </DialogTitle>
            <DialogDescription>
              Điền tên danh mục và hình đại diện để phân loại sản phẩm trên Storefront.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Tên danh mục *</Label>
              <Input
                id="categoryName"
                placeholder="ví dụ: Nồi, chảo"
                value={formValues.name}
                onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categorySlug">Đường dẫn / Slug (Tùy chọn, tự sinh nếu để trống)</Label>
              <Input
                id="categorySlug"
                placeholder="ví dụ: noi-chao"
                value={formValues.slug}
                onChange={(e) => setFormValues({ ...formValues, slug: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryImage">Đường dẫn hình ảnh đại diện (URL)</Label>
              <Input
                id="categoryImage"
                placeholder="https://..."
                value={formValues.imageUrl}
                onChange={(e) => setFormValues({ ...formValues, imageUrl: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sortOrder">Thứ tự hiển thị</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  min="0"
                  value={formValues.sortOrder}
                  onChange={(e) => setFormValues({ ...formValues, sortOrder: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <Label>Trạng thái hiển thị</Label>
                <div className="flex items-center gap-2 pt-2">
                  <Switch
                    checked={formValues.isVisible}
                    onCheckedChange={(checked) => setFormValues({ ...formValues, isVisible: checked })}
                  />
                  <span className="text-xs text-muted-foreground">
                    {formValues.isVisible ? "Hiển thị trên website" : "Ẩn khỏi website"}
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary-hover text-white font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu danh mục"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Category Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa danh mục</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa danh mục{" "}
              <span className="font-bold text-foreground">&ldquo;{selectedForDelete?.name}&rdquo;</span>?
              {selectedForDelete && selectedForDelete._count.products > 0 && (
                <span className="block mt-2 font-semibold text-destructive">
                  Cảnh báo: Danh mục này đang chứa {selectedForDelete._count.products} sản phẩm. Bạn phải chuyển sản phẩm sang danh mục khác trước khi xóa.
                </span>
              )}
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
              onClick={handleDeleteCategory}
              disabled={loading || (selectedForDelete ? selectedForDelete._count.products > 0 : false)}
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
