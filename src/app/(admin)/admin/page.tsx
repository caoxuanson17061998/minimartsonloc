import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getCurrentActor } from "@/lib/actor";
import { analyticsService } from "@/modules/order/analytics.service";
import { formatVND } from "@/shared/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardRevenueChart } from "@/components/admin/dashboard-charts";
import {
  Package,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Warehouse,
  Flame,
  CheckCircle2,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: PageProps) {
  const actor = await getCurrentActor();
  const resolvedParams = await searchParams;
  const period = resolvedParams.period || "7days";

  const dashboardData = await analyticsService.getDashboardData(period, actor);
  const { isOwner, isEmptyStore, metrics, dailyRevenue, topSellingProducts, lowStockProducts } =
    dashboardData;

  const periodOptions = [
    { label: "Hôm nay", value: "today" },
    { label: "7 ngày qua", value: "7days" },
    { label: "30 ngày qua", value: "30days" },
    { label: "Tháng này", value: "month" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Tổng quan Quản trị
          </h1>
          <p className="text-sm text-muted-foreground">
            Xin chào, <span className="font-semibold text-foreground">{actor.name}</span> (
            {isOwner ? "Chủ cửa hàng — OWNER" : "Nhân viên — STAFF"}).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Period Selector Tabs */}
          <div className="inline-flex rounded-lg border border-border bg-card p-1 text-xs">
            {periodOptions.map((opt) => {
              const isActive = period === opt.value;
              return (
                <Link
                  key={opt.value}
                  href={`/admin?period=${opt.value}`}
                  className={cn(
                    "px-3 py-1.5 rounded-md font-medium transition-colors",
                    isActive
                      ? "bg-primary text-white shadow-sm font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {opt.label}
                </Link>
              );
            })}
          </div>

          <Button asChild size="sm" className="bg-primary text-white hover:bg-primary-hover">
            <Link href="/admin/san-pham/tao-moi">
              <Package className="w-4 h-4 mr-1.5" />
              <span>Thêm sản phẩm</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Onboarding Guide if Empty Store */}
      {isEmptyStore && (
        <Card className="border-primary/30 bg-primary-surface/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-primary font-bold">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              Khởi đầu cùng Minimart Sơn Lộc
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Cửa hàng của bạn hiện chưa có sản phẩm nào. Hãy hoàn thành 3 bước dưới đây để bắt đầu bán hàng:
            </p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card p-4 rounded-xl border border-border space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">1</span>
                <span>Tạo nhóm hàng danh mục</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Thêm danh mục như Nồi chảo, Đồ điện, Bát đĩa sứ... để phân loại sản phẩm.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/admin/danh-muc">Quản lý Danh mục</Link>
              </Button>
            </div>

            <div className="bg-card p-4 rounded-xl border border-border space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">2</span>
                <span>Thêm sản phẩm đầu tiên</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Tải ảnh sản phẩm từ điện thoại, đặt tên, giá bán và số lượng tồn kho ban đầu.
              </p>
              <Button asChild size="sm" className="w-full bg-primary text-white">
                <Link href="/admin/san-pham/tao-moi">Thêm sản phẩm mới</Link>
              </Button>
            </div>

            <div className="bg-card p-4 rounded-xl border border-border space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">3</span>
                <span>Cài đặt cửa hàng & Phí ship</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Cập nhật số điện thoại hotline, địa chỉ shop, phí ship và ngưỡng miễn phí vận chuyển.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/admin/cai-dat">Cài đặt cửa hàng</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat Cards Grid */}
      <div className={cn("grid grid-cols-1 sm:grid-cols-2 gap-4", isOwner ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {/* 1. Doanh thu (Chỉ OWNER thấy) */}
        {isOwner && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Doanh thu kỳ này
              </CardTitle>
              <div className="p-2 rounded-lg bg-success-surface text-success">
                <TrendingUp className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground tabular-nums">
                {formatVND(metrics.periodRevenue ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                {metrics.revenueGrowthPercent !== null && (
                  <>
                    <span
                      className={cn(
                        "font-semibold flex items-center gap-0.5",
                        metrics.revenueGrowthPercent >= 0 ? "text-success" : "text-destructive"
                      )}
                    >
                      {metrics.revenueGrowthPercent >= 0 ? "+" : ""}
                      {metrics.revenueGrowthPercent}%
                    </span>
                    <span>so với kỳ trước</span>
                  </>
                )}
              </p>
            </CardContent>
          </Card>
        )}

        {/* 2. Tổng đơn hàng */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng số đơn hàng
            </CardTitle>
            <div className="p-2 rounded-lg bg-primary-surface text-primary">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground tabular-nums">
              {metrics.periodOrderCount} đơn
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span
                className={cn(
                  "font-semibold",
                  metrics.orderGrowthPercent >= 0 ? "text-success" : "text-destructive"
                )}
              >
                {metrics.orderGrowthPercent >= 0 ? "+" : ""}
                {metrics.orderGrowthPercent}%
              </span>
              <span>so với kỳ trước</span>
            </p>
          </CardContent>
        </Card>

        {/* 3. Đơn hàng chờ xử lý */}
        <Card className={cn(metrics.pendingOrdersCount > 0 && "border-warning/50")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Đơn chờ xác nhận
            </CardTitle>
            <div className="p-2 rounded-lg bg-warning-surface text-warning">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning tabular-nums">
              {metrics.pendingOrdersCount} đơn
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              <Link href="/admin/don-hang?status=PENDING" className="text-primary hover:underline font-medium">
                Xem và xác nhận ngay →
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* 4. Sản phẩm sắp hết hàng */}
        <Card className={cn(metrics.lowStockCount > 0 && "border-destructive/50")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sản phẩm sắp hết hàng
            </CardTitle>
            <div className="p-2 rounded-lg bg-destructive-surface text-destructive">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive tabular-nums">
              {metrics.lowStockCount} sản phẩm
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              <Link href="/admin/ton-kho?filter=low_stock" className="text-primary hover:underline font-medium">
                Kiểm tra và nhập thêm →
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart (OWNER Only) */}
      {isOwner && (
        <DashboardRevenueChart
          data={dailyRevenue}
          title={`Biểu đồ doanh thu (${periodOptions.find((p) => p.value === period)?.label || "Kỳ chọn"})`}
          isOwner={isOwner}
        />
      )}

      {/* Two columns: Top Products & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-base flex items-center gap-2">
                <Flame className="w-4 h-4 text-accent" />
                Sản phẩm bán chạy nhất
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Xếp hạng theo số lượng đã giao trong kỳ
              </p>
            </div>
            {isOwner && (
              <Button asChild variant="ghost" size="sm" className="text-xs text-primary">
                <Link href="/admin/bao-cao">Xem chi tiết</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {topSellingProducts.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                Chưa có đơn hàng nào được giao trong khoảng thời gian này.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {topSellingProducts.map((p, idx) => (
                  <div key={p.productId + idx} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-center text-xs font-bold text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-muted border border-border relative overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {p.imageUrl ? (
                          <Image
                            src={p.imageUrl}
                            alt={p.productName}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {p.productName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Đã bán: <strong className="text-foreground">{p.quantitySold}</strong> cái
                        </div>
                      </div>
                    </div>

                    {isOwner && p.revenue !== null && (
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-bold text-foreground tabular-nums">
                          {formatVND(p.revenue)}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" />
                Cảnh báo tồn kho thấp
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Sản phẩm có tồn kho bằng hoặc dưới ngưỡng cấu hình
              </p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs text-primary">
              <Link href="/admin/ton-kho?filter=low_stock">Tất cả</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground">
                Tất cả sản phẩm hiện đang có đủ tồn kho an toàn.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {lowStockProducts.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-muted border border-border relative overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        ) : (
                          <Package className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {item.productName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.variantLabel ? `Biến thể: ${item.variantLabel}` : "Sản phẩm đơn"}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 flex items-center gap-2">
                      <Badge
                        variant={item.stockQty === 0 ? "destructive" : "warning"}
                        className="text-xs font-bold"
                      >
                        {item.stockQty === 0 ? "Hết hàng" : `Còn ${item.stockQty}`}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Quản lý Sản phẩm
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Xem danh sách, thêm mới, cập nhật giá và số lượng tồn kho sản phẩm.
            </p>
            <Button asChild variant="outline" size="sm" className="w-full justify-between">
              <Link href="/admin/san-pham">
                <span>Vào trang Sản phẩm</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-primary" />
              Quản lý Tồn kho
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Điều chỉnh số lượng tồn kho nhanh, xem lịch sử xuất nhập kho.
            </p>
            <Button asChild variant="outline" size="sm" className="w-full justify-between">
              <Link href="/admin/ton-kho">
                <span>Vào trang Tồn kho</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {isOwner && (
          <Card className="hover:border-primary/50 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Báo cáo Kinh doanh
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Báo cáo chi tiết doanh thu, giá trị đơn trung bình (AOV) và tỷ lệ thanh toán.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full justify-between">
                <Link href="/admin/bao-cao">
                  <span>Vào trang Báo cáo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
