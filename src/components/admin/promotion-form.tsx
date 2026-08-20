"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Info,
  Tag,
  Percent,
  Calendar,
  Sparkles,
  Loader2,
  Check,
  AlertCircle,
  FolderTree,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  createPromotionAction,
  updatePromotionAction,
} from "@/modules/promotion/promotion.actions";
import type { PromotionItemDTO } from "@/modules/promotion/types";

interface SimpleCategory {
  id: string;
  name: string;
}

interface SimpleProduct {
  id: string;
  name: string;
  categoryName?: string;
}

interface PromotionFormProps {
  initialData?: PromotionItemDTO | null;
  categories: SimpleCategory[];
  products: SimpleProduct[];
}

export function PromotionForm({
  initialData,
  categories,
  products,
}: PromotionFormProps) {
  const router = useRouter();
  const isEditing = !!initialData;

  // Form states
  const [name, setName] = useState(initialData?.name || "");
  const [couponCode, setCouponCode] = useState(initialData?.couponCode || "");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED">(
    initialData?.discountType || "PERCENT"
  );
  const [discountValue, setDiscountValue] = useState<number | string>(
    initialData?.discountValue ?? ""
  );
  const [scope, setScope] = useState<"ORDER" | "CATEGORY" | "PRODUCT">(
    initialData?.scope || "ORDER"
  );
  const [minOrderValue, setMinOrderValue] = useState<number | string>(
    initialData?.minOrderValue ?? ""
  );
  const [maxUses, setMaxUses] = useState<number | string>(
    initialData?.maxUses ?? ""
  );

  // Format date helper: YYYY-MM-DDTHH:mm for datetime-local input
  const toLocalIso = (date: Date | string) => {
    const d = new Date(date);
    const pad = (n: number) => (n < 10 ? "0" + n : n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const defaultStart = new Date();
  const defaultEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days later

  const [startAt, setStartAt] = useState(
    initialData?.startAt ? toLocalIso(initialData.startAt) : toLocalIso(defaultStart)
  );
  const [endAt, setEndAt] = useState(
    initialData?.endAt ? toLocalIso(initialData.endAt) : toLocalIso(defaultEnd)
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  // Targets
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    initialData?.targetCategoryIds || []
  );
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>(
    initialData?.targetProductIds || []
  );

  const [productSearch, setProductSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sinh mã voucher ngẫu nhiên
  const handleGenerateCode = () => {
    const prefixes = ["SONLOC", "KM", "GIAMGIA", "SALE"];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setCouponCode(`${prefix}${randomNum}`);
  };

  const handleToggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleToggleProduct = (prodId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(prodId) ? prev.filter((id) => id !== prodId) : [...prev, prodId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation cơ bản client
    if (!name.trim()) {
      setFormError("Vui lòng nhập tên chương trình khuyến mãi.");
      return;
    }

    const numDiscountValue = Number(discountValue);
    if (isNaN(numDiscountValue) || numDiscountValue <= 0) {
      setFormError("Vui lòng nhập mức giảm giá hợp lệ lớn hơn 0.");
      return;
    }

    if (discountType === "PERCENT" && numDiscountValue > 100) {
      setFormError("Giảm theo phần trăm không được vượt quá 100%.");
      return;
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    if (endDate.getTime() <= startDate.getTime()) {
      setFormError("Thời gian kết thúc phải sau thời gian bắt đầu.");
      return;
    }

    if (scope === "CATEGORY" && selectedCategoryIds.length === 0) {
      setFormError("Vui lòng chọn ít nhất một danh mục áp dụng.");
      return;
    }

    if (scope === "PRODUCT" && selectedProductIds.length === 0) {
      setFormError("Vui lòng chọn ít nhất một sản phẩm áp dụng.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      discountType,
      discountValue: numDiscountValue,
      scope,
      couponCode: couponCode.trim() ? couponCode.trim().toUpperCase() : null,
      minOrderValue: minOrderValue !== "" ? Number(minOrderValue) : null,
      maxUses: maxUses !== "" ? Number(maxUses) : null,
      startAt: startDate,
      endAt: endDate,
      isActive,
      targetCategoryIds: scope === "CATEGORY" ? selectedCategoryIds : [],
      targetProductIds: scope === "PRODUCT" ? selectedProductIds : [],
    };

    let res;
    if (isEditing && initialData) {
      res = await updatePromotionAction(initialData.id, payload);
    } else {
      res = await createPromotionAction(payload);
    }

    setIsSubmitting(false);

    if (res.success) {
      router.push("/admin/khuyen-mai");
    } else {
      setFormError(res.error || "Có lỗi xảy ra khi lưu chương trình khuyến mãi.");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto pb-24 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? "Chỉnh sửa khuyến mãi" : "Thêm khuyến mãi mới"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isEditing
              ? `Chỉnh sửa thông tin chương trình: ${initialData?.name}`
              : "Tạo chương trình ưu đãi hoặc mã voucher giảm giá mới"}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-3">
          <Link href="/admin/khuyen-mai">
            <Button variant="outline" type="button">
              Hủy
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary-hover text-white font-semibold min-w-[120px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Đang lưu...
              </>
            ) : isEditing ? (
              "Lưu thay đổi"
            ) : (
              "Tạo khuyến mãi"
            )}
          </Button>
        </div>
      </div>

      {formError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Thông tin chung */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6 space-y-5">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            Thông tin chung
          </h3>

          <div className="space-y-4">
            {/* Tên chương trình */}
            <div>
              <Label className="text-sm font-medium text-slate-900">
                Tên chương trình khuyến mãi <span className="text-destructive">*</span>
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Mừng Lễ Quốc Khánh 2/9, Giảm giá Nồi chảo..."
                className="mt-1.5"
                required
              />
            </div>

            {/* Mã voucher & Trạng thái */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label className="text-sm font-medium text-slate-900">
                  Mã voucher (Coupon Code)
                </Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="VD: SONLOC50K"
                    className="uppercase font-bold tracking-wider text-accent"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGenerateCode}
                    className="whitespace-nowrap text-xs gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    Sinh mã
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Để trống nếu muốn áp dụng tự động cho toàn bộ khách hàng.
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium text-slate-900">Trạng thái kích hoạt</Label>
                <div className="flex items-center gap-3 mt-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
                  </label>
                  <span className="text-sm font-medium text-slate-700">
                    {isActive ? "Đang bật (Active)" : "Tạm tắt (Inactive)"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Mức giảm giá & Điều kiện */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mức giảm */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Percent className="w-5 h-5 text-primary" />
              Mức giảm giá
            </h3>

            {/* Loại giảm giá radio */}
            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
                <input
                  type="radio"
                  name="discountType"
                  value="PERCENT"
                  checked={discountType === "PERCENT"}
                  onChange={() => setDiscountType("PERCENT")}
                  className="w-4 h-4 text-primary border-slate-300 focus:ring-primary"
                />
                Theo phần trăm (%)
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-800">
                <input
                  type="radio"
                  name="discountType"
                  value="FIXED"
                  checked={discountType === "FIXED"}
                  onChange={() => setDiscountType("FIXED")}
                  className="w-4 h-4 text-primary border-slate-300 focus:ring-primary"
                />
                Số tiền cố định (đ)
              </label>
            </div>

            {/* Giá trị giảm */}
            <div>
              <Label className="text-sm font-medium text-slate-900">
                Giá trị giảm <span className="text-destructive">*</span>
              </Label>
              <div className="relative mt-1.5">
                <Input
                  type="number"
                  min="1"
                  max={discountType === "PERCENT" ? "100" : undefined}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder={discountType === "PERCENT" ? "VD: 15" : "VD: 50000"}
                  className="pr-10 font-bold"
                  required
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                  {discountType === "PERCENT" ? "%" : "đ"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Điều kiện & Giới hạn */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Tag className="w-5 h-5 text-primary" />
              Điều kiện & Giới hạn
            </h3>

            {/* Đơn tối thiểu */}
            <div>
              <Label className="text-sm font-medium text-slate-900">
                Giá trị đơn tối thiểu (đ)
              </Label>
              <Input
                type="number"
                min="0"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                placeholder="VD: 300000 (Để trống nếu không yêu cầu)"
                className="mt-1.5"
              />
            </div>

            {/* Lượt dùng tối đa */}
            <div>
              <Label className="text-sm font-medium text-slate-900">
                Giới hạn lượt dùng tối đa
              </Label>
              <Input
                type="number"
                min="1"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="VD: 100 (Để trống nếu không giới hạn)"
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Phạm vi áp dụng */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6 space-y-5">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-primary" />
            Phạm vi áp dụng
          </h3>

          {/* Scope radio */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div
              onClick={() => setScope("ORDER")}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                scope === "ORDER"
                  ? "border-primary bg-blue-50/50 text-primary font-semibold"
                  : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
              }`}
            >
              <Tag className="w-5 h-5" />
              <span>Toàn bộ đơn hàng</span>
            </div>

            <div
              onClick={() => setScope("CATEGORY")}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                scope === "CATEGORY"
                  ? "border-primary bg-blue-50/50 text-primary font-semibold"
                  : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
              }`}
            >
              <FolderTree className="w-5 h-5" />
              <span>Theo danh mục</span>
            </div>

            <div
              onClick={() => setScope("PRODUCT")}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                scope === "PRODUCT"
                  ? "border-primary bg-blue-50/50 text-primary font-semibold"
                  : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Theo sản phẩm</span>
            </div>
          </div>

          {/* Picker Danh mục */}
          {scope === "CATEGORY" && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <Label className="text-sm font-medium text-slate-900">
                Chọn danh mục áp dụng ({selectedCategoryIds.length} đã chọn):
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {categories.map((cat) => {
                  const isChecked = selectedCategoryIds.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                        isChecked
                          ? "border-primary bg-blue-50 text-primary font-semibold"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleCategory(cat.id)}
                        className="sr-only"
                      />
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          isChecked ? "bg-primary border-primary text-white" : "border-slate-300"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                      </div>
                      <span className="truncate">{cat.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Picker Sản phẩm */}
          {scope === "PRODUCT" && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-slate-900">
                  Chọn sản phẩm áp dụng ({selectedProductIds.length} đã chọn):
                </Label>
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Lọc sản phẩm..."
                  className="max-w-xs h-8 text-xs"
                />
              </div>

              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 p-2">
                {filteredProducts.map((prod) => {
                  const isChecked = selectedProductIds.includes(prod.id);
                  return (
                    <label
                      key={prod.id}
                      className="p-2 flex items-center justify-between hover:bg-slate-50 rounded cursor-pointer text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleProduct(prod.id)}
                          className="w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary"
                        />
                        <span className="font-medium text-slate-800">{prod.name}</span>
                      </div>
                      {prod.categoryName && (
                        <span className="text-slate-400 text-xs">{prod.categoryName}</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Thời gian áp dụng */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Thời gian áp dụng
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label className="text-sm font-medium text-slate-900">
                Thời gian bắt đầu <span className="text-destructive">*</span>
              </Label>
              <Input
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                className="mt-1.5"
                required
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-slate-900">
                Thời gian kết thúc <span className="text-destructive">*</span>
              </Label>
              <Input
                type="datetime-local"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                className="mt-1.5"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Sticky CTA Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-lg flex gap-3 z-30">
        <Link href="/admin/khuyen-mai" className="flex-1">
          <Button variant="outline" type="button" className="w-full h-11">
            Hủy
          </Button>
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 h-11 bg-primary hover:bg-primary-hover text-white font-semibold"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isEditing ? (
            "Lưu thay đổi"
          ) : (
            "Tạo khuyến mãi"
          )}
        </Button>
      </div>
    </form>
  );
}
