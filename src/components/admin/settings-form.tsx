"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { updateStoreSettingsAction } from "@/modules/settings/actions";
import type { StoreSettings } from "@prisma/client";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface SettingsFormProps {
  initialSettings: StoreSettings;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();
  const [formData, setFormData] = React.useState({
    storeName: initialSettings.storeName,
    logoUrl: initialSettings.logoUrl ?? "",
    phone: initialSettings.phone,
    address: initialSettings.address,
    openingHours: initialSettings.openingHours,
    shippingFee: initialSettings.shippingFee,
    freeShippingThreshold: initialSettings.freeShippingThreshold,
    lowStockThreshold: initialSettings.lowStockThreshold,
    codEnabled: initialSettings.codEnabled,
    sepayEnabled: initialSettings.sepayEnabled,
    shippingPolicy: initialSettings.shippingPolicy ?? "",
    returnPolicy: initialSettings.returnPolicy ?? "",
  });

  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await updateStoreSettingsAction(formData);
    setLoading(false);

    if (result.success) {
      setSuccessMessage("Đã lưu các thay đổi cài đặt cửa hàng thành công.");
      router.refresh();
    } else {
      setErrorMessage(result.error || "Có lỗi xảy ra khi lưu cài đặt.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      {/* 1. Thông tin chung */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Thông tin chung</CardTitle>
          <CardDescription>Thông tin hiển thị trên Header, Footer và trong đơn hàng.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="storeName">Tên cửa hàng *</Label>
              <Input
                id="storeName"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Hotline liên hệ *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address">Địa chỉ cửa hàng *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="openingHours">Giờ mở cửa *</Label>
              <Input
                id="openingHours"
                value={formData.openingHours}
                onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Đường dẫn Logo (tùy chọn)</Label>
            <Input
              id="logoUrl"
              placeholder="https://..."
              value={formData.logoUrl}
              onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Vận chuyển & Tồn kho */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">2. Vận chuyển & Tồn kho</CardTitle>
          <CardDescription>Cấu hình mức phí giao hàng và ngưỡng cảnh báo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shippingFee">Phí ship cố định (VNĐ) *</Label>
              <Input
                id="shippingFee"
                type="number"
                min="0"
                step="1000"
                value={formData.shippingFee}
                onChange={(e) => setFormData({ ...formData, shippingFee: Number(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="freeShippingThreshold">Ngưỡng miễn phí ship (VNĐ) *</Label>
              <Input
                id="freeShippingThreshold"
                type="number"
                min="0"
                step="10000"
                value={formData.freeShippingThreshold}
                onChange={(e) => setFormData({ ...formData, freeShippingThreshold: Number(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lowStockThreshold">Ngưỡng cảnh báo sắp hết (SP) *</Label>
              <Input
                id="lowStockThreshold"
                type="number"
                min="1"
                value={formData.lowStockThreshold}
                onChange={(e) => setFormData({ ...formData, lowStockThreshold: Number(e.target.value) })}
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Phương thức thanh toán */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">3. Phương thức thanh toán</CardTitle>
          <CardDescription>Bật hoặc tắt các phương thức thanh toán khách có thể chọn khi đặt hàng.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <span className="font-semibold text-sm block">Thanh toán khi nhận hàng (COD)</span>
              <span className="text-xs text-muted-foreground">Khách thanh toán tiền mặt trực tiếp cho shipper.</span>
            </div>
            <Switch
              checked={formData.codEnabled}
              onCheckedChange={(checked) => setFormData({ ...formData, codEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div>
              <span className="font-semibold text-sm block">Thanh toán Online (SePay VietQR)</span>
              <span className="text-xs text-muted-foreground">Khách quét mã QR chuyển khoản ngân hàng tự động.</span>
            </div>
            <Switch
              checked={formData.sepayEnabled}
              onCheckedChange={(checked) => setFormData({ ...formData, sepayEnabled: checked })}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Lưu ý: Bắt buộc phải bật ít nhất một phương thức thanh toán.
          </p>
        </CardContent>
      </Card>

      {/* 4. Chính sách cửa hàng */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">4. Chính sách cửa hàng</CardTitle>
          <CardDescription>Nội dung chính sách hiển thị tại chân trang và trang thanh toán.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shippingPolicy">Chính sách giao hàng</Label>
            <Textarea
              id="shippingPolicy"
              rows={3}
              placeholder="Nội dung chính sách giao hàng..."
              value={formData.shippingPolicy}
              onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="returnPolicy">Chính sách đổi trả</Label>
            <Textarea
              id="returnPolicy"
              rows={3}
              placeholder="Nội dung chính sách đổi trả..."
              value={formData.returnPolicy}
              onChange={(e) => setFormData({ ...formData, returnPolicy: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button Bar */}
      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-8 bg-primary hover:bg-primary-hover text-white shadow-md font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Đang lưu...
            </>
          ) : (
            "Lưu thay đổi"
          )}
        </Button>
      </div>
    </form>
  );
}
