"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  User,
  Package,
  LogOut,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Eye,
  ShoppingBag,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { OrderStatusBadge } from "@/components/admin/order-status-badge";
import { updateCustomerProfileAction } from "@/modules/customer/customer.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Pagination } from "@/components/ui/pagination";
import type { CustomerDetailDTO } from "@/modules/customer/types";

interface CustomerAccountViewProps {
  customer: CustomerDetailDTO;
}

const ORDERS_PAGE_SIZE = 5;

export function CustomerAccountView({ customer }: CustomerAccountViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(customer.name);
  const [address, setAddress] = useState(customer.lastAddress || "");
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [orderPage, setOrderPage] = useState(1);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const res = await updateCustomerProfileAction({
        name: name.trim(),
        address: address.trim() || undefined,
      });

      if (!res.success) {
        setErrorMsg(res.error || "Không thể cập nhật thông tin.");
      } else {
        setSuccessMsg("Cập nhật thông tin thành công.");
        setIsEditing(false);
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tài khoản của tôi
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Xin chào, <strong className="text-foreground">{customer.name}</strong>!
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive-surface w-fit"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </Button>
      </div>

      {/* Messages */}
      {errorMsg && (
        <Alert variant="destructive">
          <AlertCircle className="w-5 h-5" />
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      {successMsg && (
        <Alert variant="success">
          <CheckCircle2 className="w-5 h-5" />
          <AlertDescription>{successMsg}</AlertDescription>
        </Alert>
      )}

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Personal Profile */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="font-bold text-base flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <span>Thông tin cá nhân</span>
              </CardTitle>
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsEditing(true)}
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  title="Chỉnh sửa thông tin"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              )}
            </CardHeader>

            <CardContent>
              {!isEditing ? (
                <div className="space-y-3.5 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground block">Họ và tên:</span>
                    <span className="font-semibold text-foreground">{customer.name}</span>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground block">Số điện thoại:</span>
                    <span className="font-medium text-foreground">{customer.phoneNormalized}</span>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground block">Địa chỉ nhận hàng:</span>
                    <span className="font-medium text-foreground">
                      {customer.lastAddress || "Chưa thiết lập địa chỉ"}
                    </span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-xs font-semibold">
                      Họ và tên <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="address" className="text-xs font-semibold">
                      Địa chỉ nhận hàng
                    </Label>
                    <Textarea
                      id="address"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsEditing(false);
                        setName(customer.name);
                        setAddress(customer.lastAddress || "");
                      }}
                    >
                      Hủy
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isPending}
                    >
                      {isPending ? "Lưu..." : "Lưu thay đổi"}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Orders History */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="shadow-xs">
            <CardHeader>
              <CardTitle className="font-bold text-base flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <span>Đơn hàng đã đặt ({customer.orders.length})</span>
              </CardTitle>
            </CardHeader>

            <CardContent>
              {customer.orders.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto text-placeholder">
                    <Package className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">Bạn chưa có đơn hàng nào</h3>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                    Khám phá các sản phẩm gia dụng chất lượng cao tại Minimart Sơn Lộc ngay hôm nay!
                  </p>
                  <Button asChild size="sm">
                    <Link href="/san-pham">
                      Bắt đầu mua sắm
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-border">
                    {customer.orders
                      .slice((orderPage - 1) * ORDERS_PAGE_SIZE, orderPage * ORDERS_PAGE_SIZE)
                      .map((order) => {
                        const firstItem = order.items[0];
                        return (
                          <div
                            key={order.id}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <Link
                                  href={`/tai-khoan/don-hang/${order.code}`}
                                  className="font-bold text-primary text-sm hover:underline"
                                >
                                  #{order.code}
                                </Link>
                                <OrderStatusBadge status={order.status} />
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {formatDateTime(order.createdAt)}
                              </p>
                              <p className="text-xs font-medium text-foreground">
                                {firstItem?.productName || "Sản phẩm"}
                                {order.items.length > 1 && ` (+${order.items.length - 1} sản phẩm khác)`}
                              </p>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4">
                              <div className="text-left sm:text-right">
                                <span className="text-[11px] text-muted-foreground block">Tổng tiền:</span>
                                <span className="text-sm font-bold text-foreground tabular-nums">
                                  {formatCurrency(order.total)}
                                </span>
                              </div>

                              <Button
                                asChild
                                variant="secondary"
                                size="sm"
                                className="gap-1 shrink-0"
                              >
                                <Link href={`/tai-khoan/don-hang/${order.code}`}>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Chi tiết</span>
                                </Link>
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <Pagination
                    currentPage={orderPage}
                    totalPages={Math.ceil(customer.orders.length / ORDERS_PAGE_SIZE) || 1}
                    totalItems={customer.orders.length}
                    pageSize={ORDERS_PAGE_SIZE}
                    itemLabel="đơn hàng"
                    onPageChange={(p) => setOrderPage(p)}
                  />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

