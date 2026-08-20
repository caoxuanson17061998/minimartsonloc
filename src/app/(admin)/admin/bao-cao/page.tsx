import React from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentActor } from "@/lib/actor";
import { analyticsService } from "@/modules/order/analytics.service";
import { formatVND } from "@/shared/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  ShoppingBag,
  CreditCard,
  Percent,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Banknote,
  QrCode,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PageProps {
  searchParams: Promise<{
    period?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const actor = await getCurrentActor();
  if (actor.role !== "OWNER") {
    redirect("/admin");
  }

  const resolvedParams = await searchParams;
  const period = resolvedParams.period || "7days";

  const reportsData = await analyticsService.getReportsData(
    {
      period,
      from: resolvedParams.from,
      to: resolvedParams.to,
    },
    actor
  );

  const { summary, dailyStats, paymentBreakdown, statusBreakdown, topProducts } = reportsData;

  const periodButtons = [
    { label: "7 ngày qua", value: "7days" },
    { label: "30 ngày qua", value: "30days" },
    { label: "Tháng này", value: "month" },
    { label: "Tháng trước", value: "last_month" },
  ];

  const maxRevenue = Math.max(...dailyStats.map((d) => d.revenue), 100000);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Link href="/admin" className="hover:underline">Admin</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium">Báo cáo kinh doanh</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Báo cáo Kinh doanh
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Theo dõi doanh thu, hiệu quả bán hàng và các chỉ số vận hành chi tiết.
          </p>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-border bg-card p-1 text-xs">
            {periodButtons.map((btn) => {
              const isActive = period === btn.value;
              return (
                <Link
                  key={btn.value}
                  href={`/admin/bao-cao?period=${btn.value}`}
                  className={cn(
                    "px-3 py-1.5 rounded-md font-medium transition-colors",
                    isActive
                      ? "bg-primary text-white shadow-sm font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {btn.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Doanh thu */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng doanh thu
            </CardTitle>
            <div className="p-2 rounded-lg bg-success-surface text-success">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground tabular-nums">
              {formatVND(summary.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span
                className={cn(
                  "font-semibold flex items-center",
                  summary.revenueGrowth >= 0 ? "text-success" : "text-destructive"
                )}
              >
                {summary.revenueGrowth >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                )}
                {summary.revenueGrowth >= 0 ? "+" : ""}
                {summary.revenueGrowth}%
              </span>
              <span>so với kỳ trước</span>
            </p>
          </CardContent>
        </Card>

        {/* Tổng đơn hàng */}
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
              {summary.totalOrders} đơn
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span
                className={cn(
                  "font-semibold flex items-center",
                  summary.ordersGrowth >= 0 ? "text-success" : "text-destructive"
                )}
              >
                {summary.ordersGrowth >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                )}
                {summary.ordersGrowth >= 0 ? "+" : ""}
                {summary.ordersGrowth}%
              </span>
              <span>(Giao thành công: {summary.deliveredOrdersCount})</span>
            </p>
          </CardContent>
        </Card>

        {/* Giá trị đơn TB (AOV) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Giá trị TB mỗi đơn (AOV)
            </CardTitle>
            <div className="p-2 rounded-lg bg-info-surface text-info">
              <CreditCard className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground tabular-nums">
              {formatVND(summary.aov)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <span
                className={cn(
                  "font-semibold flex items-center",
                  summary.aovGrowth >= 0 ? "text-success" : "text-destructive"
                )}
              >
                {summary.aovGrowth >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                )}
                {summary.aovGrowth >= 0 ? "+" : ""}
                {summary.aovGrowth}%
              </span>
              <span>so với kỳ trước</span>
            </p>
          </CardContent>
        </Card>

        {/* Tỷ lệ hoàn tất / hủy */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tỷ lệ hoàn tất đơn
            </CardTitle>
            <div className="p-2 rounded-lg bg-warning-surface text-warning">
              <Percent className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground tabular-nums">
              {summary.totalOrders > 0 ? (100 - summary.cancellationRate).toFixed(1) : 100}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Tỷ lệ hủy: <span className="text-destructive font-semibold">{summary.cancellationRate}%</span> ({summary.cancelledOrdersCount} đơn)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend Chart */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
          <div>
            <CardTitle className="text-base font-bold">
              Xu hướng Doanh thu & Đơn hàng theo ngày
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Chỉ tính các đơn hàng có trạng thái Đã giao
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-primary" />
              <span>Doanh thu</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-success" />
              <span>Số đơn đã giao</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-56 flex items-end gap-1.5 sm:gap-3 pt-6 pb-2 border-b border-border">
            {dailyStats.map((item) => {
              const heightPercent = Math.max(Math.round((item.revenue / maxRevenue) * 100), 4);

              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
                  title={`${item.date}: ${formatVND(item.revenue)} (${item.deliveredCount} đơn đã giao)`}
                >
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={cn(
                      "w-full max-w-[28px] rounded-t-md transition-all",
                      item.revenue > 0 ? "bg-primary/80 group-hover:bg-primary" : "bg-muted"
                    )}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between items-center text-[10px] sm:text-xs text-muted-foreground pt-2">
            {dailyStats.length <= 10 ? (
              dailyStats.map((d) => <span key={d.date}>{d.label}</span>)
            ) : (
              <>
                <span>{dailyStats[0]?.label}</span>
                <span>{dailyStats[Math.floor(dailyStats.length / 2)]?.label}</span>
                <span>{dailyStats[dailyStats.length - 1]?.label}</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Two Breakdown Cards: Payment Methods & Order Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" />
              Phân bổ Phương thức Thanh toán
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Dựa trên doanh thu các đơn đã giao thành công
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* COD */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  <Banknote className="w-4 h-4 text-success" />
                  COD (Thanh toán khi nhận hàng)
                </span>
                <span className="tabular-nums font-bold">
                  {formatVND(paymentBreakdown.cod.revenue)} ({paymentBreakdown.cod.percentage}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-success rounded-full"
                  style={{ width: `${paymentBreakdown.cod.percentage}%` }}
                />
              </div>
              <div className="text-[11px] text-muted-foreground text-right">
                {paymentBreakdown.cod.count} đơn hàng
              </div>
            </div>

            {/* SePay */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  <QrCode className="w-4 h-4 text-primary" />
                  SePay (Chuyển khoản VietQR)
                </span>
                <span className="tabular-nums font-bold">
                  {formatVND(paymentBreakdown.sepay.revenue)} ({paymentBreakdown.sepay.percentage}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${paymentBreakdown.sepay.percentage}%` }}
                />
              </div>
              <div className="text-[11px] text-muted-foreground text-right">
                {paymentBreakdown.sepay.count} đơn hàng
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Breakdown */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-primary" />
              Phân bổ Trạng thái Đơn hàng
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Tổng số {summary.totalOrders} đơn hàng tạo trong kỳ
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-success-surface/50 border border-success/20 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                <div>
                  <div className="text-muted-foreground">Đã giao</div>
                  <div className="text-base font-bold text-success tabular-nums">
                    {statusBreakdown.DELIVERED} đơn
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-info-surface/50 border border-info/20 flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-info flex-shrink-0" />
                <div>
                  <div className="text-muted-foreground">Đang giao</div>
                  <div className="text-base font-bold text-info tabular-nums">
                    {statusBreakdown.SHIPPING} đơn
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-warning-surface/50 border border-warning/20 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-warning flex-shrink-0" />
                <div>
                  <div className="text-muted-foreground">Chờ xử lý / Đã XN</div>
                  <div className="text-base font-bold text-warning tabular-nums">
                    {statusBreakdown.PENDING + statusBreakdown.CONFIRMED} đơn
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-destructive-surface/50 border border-destructive/20 flex items-center gap-2.5">
                <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                <div>
                  <div className="text-muted-foreground">Đã hủy</div>
                  <div className="text-base font-bold text-destructive tabular-nums">
                    {statusBreakdown.CANCELLED} đơn
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            Bảng xếp hạng Sản phẩm theo Doanh thu
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Danh sách các sản phẩm đóng góp nhiều nhất vào doanh thu của cửa hàng
          </p>
        </CardHeader>
        <CardContent>
          {topProducts.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">
              Không có dữ liệu bán hàng trong khoảng thời gian đã chọn.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-muted-foreground bg-muted/50 border-b border-border uppercase text-[11px]">
                  <tr>
                    <th className="py-2.5 px-3">STT</th>
                    <th className="py-2.5 px-3">Sản phẩm</th>
                    <th className="py-2.5 px-3">Danh mục</th>
                    <th className="py-2.5 px-3 text-right">Đã bán</th>
                    <th className="py-2.5 px-3 text-right">Doanh thu</th>
                    <th className="py-2.5 px-3 text-right">Tỷ trọng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {topProducts.map((p, idx) => (
                    <tr key={p.productId + idx} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-3 font-semibold text-muted-foreground">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5 min-w-[180px]">
                          <div className="w-8 h-8 rounded bg-muted border border-border relative overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {p.imageUrl ? (
                              <Image
                                src={p.imageUrl}
                                alt={p.productName}
                                fill
                                className="object-cover"
                                sizes="32px"
                              />
                            ) : (
                              <Package className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          <span className="font-medium text-foreground">{p.productName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-muted-foreground">
                        {p.categoryName}
                      </td>
                      <td className="py-3 px-3 text-right font-medium tabular-nums">
                        {p.quantitySold}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-foreground tabular-nums">
                        {formatVND(p.revenue)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-primary tabular-nums">
                        {p.revenuePercentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
