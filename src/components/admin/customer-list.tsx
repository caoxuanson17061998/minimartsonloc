"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Phone,
  Eye,
  X,
  Users,
} from "lucide-react";
import { formatCurrency, formatDateTime } from "@/shared/format";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { CustomerListItemDTO } from "@/modules/customer/types";

interface CustomerListProps {
  initialCustomers: CustomerListItemDTO[];
  total: number;
  page: number;
  pageSize?: number;
  totalPages: number;
  currentSearch: string;
  currentSort: string;
}

export function CustomerList({
  initialCustomers,
  total,
  page,
  totalPages,
  currentSearch = "",
  currentSort = "total_spent_desc",
}: CustomerListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(currentSearch);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`/admin/khach-hang?${params.toString()}`);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sortBy", e.target.value);
    params.set("page", "1");
    router.push(`/admin/khach-hang?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Quản lý Khách hàng
            </h1>
            <Badge variant="secondary">
              {total} khách hàng
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Danh sách khách hàng tự động gộp theo số điện thoại và lịch sử chi tiêu
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <Card className="p-3 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearch} className="flex-1 w-full flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
              <Input
                type="text"
                placeholder="Tìm theo họ tên hoặc số điện thoại..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-9"
              />
              {searchTerm && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSearchTerm("");
                    const params = new URLSearchParams(searchParams.toString());
                    params.delete("search");
                    router.push(`/admin/khach-hang?${params.toString()}`);
                  }}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-placeholder hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              className="shrink-0"
            >
              Tìm kiếm
            </Button>
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Sắp xếp:</span>
            <Select
              value={currentSort}
              onChange={handleSortChange}
              className="w-auto text-sm"
            >
              <option value="total_spent_desc">Chi tiêu nhiều nhất</option>
              <option value="orders_desc">Đơn hàng nhiều nhất</option>
              <option value="created_desc">Mới nhất</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Main Content */}
      {initialCustomers.length === 0 ? (
        <Card className="p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 text-placeholder">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {searchTerm ? "Không tìm thấy khách hàng phù hợp" : "Chưa có khách hàng nào"}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            {searchTerm
              ? "Thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại số điện thoại."
              : "Danh sách khách hàng sẽ tự động xuất hiện khi có đơn hàng được tạo."}
          </p>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden lg:block overflow-hidden shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Số điện thoại</TableHead>
                  <TableHead>Số đơn hàng</TableHead>
                  <TableHead>
                    <span>Tổng chi tiêu</span>
                    <span className="text-[10px] text-muted-foreground lowercase block font-normal">
                      (chỉ tính đơn Đã giao)
                    </span>
                  </TableHead>
                  <TableHead>Đơn gần nhất</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialCustomers.map((cust) => {
                  const initials = cust.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(-2)
                    .toUpperCase();

                  return (
                    <TableRow
                      key={cust.id}
                      className="group"
                    >
                      {/* Tên */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-surface text-primary border border-primary/20 flex items-center justify-center font-bold text-xs shrink-0">
                            {initials || "KH"}
                          </div>
                          <div>
                            <Link
                              href={`/admin/khach-hang/${cust.id}`}
                              className="font-semibold text-foreground hover:text-primary hover:underline block"
                            >
                              {cust.name}
                            </Link>
                            {cust.lastAddress && (
                              <span className="text-xs text-muted-foreground block truncate max-w-[220px]">
                                {cust.lastAddress}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* SĐT */}
                      <TableCell>
                        <a
                          href={`tel:${cust.phoneNormalized}`}
                          className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{cust.phoneNormalized}</span>
                        </a>
                      </TableCell>

                      {/* Số đơn */}
                      <TableCell className="font-medium text-foreground">
                        {cust.orderCount} đơn
                      </TableCell>

                      {/* Tổng chi tiêu */}
                      <TableCell className="font-bold text-foreground tabular-nums">
                        {formatCurrency(cust.totalSpent)}
                      </TableCell>

                      {/* Đơn gần nhất */}
                      <TableCell className="text-muted-foreground text-xs">
                        {cust.lastOrderDate ? formatDateTime(cust.lastOrderDate) : "—"}
                      </TableCell>

                      {/* Thao tác */}
                      <TableCell className="text-right">
                        <Button
                          asChild
                          variant="secondary"
                          size="sm"
                          className="gap-1"
                        >
                          <Link href={`/admin/khach-hang/${cust.id}`}>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Chi tiết</span>
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <div className="p-3 bg-muted/30 border-t border-border text-xs text-muted-foreground">
              * <strong>Quy tắc tính toán:</strong> Tổng chi tiêu của khách hàng chỉ tính các đơn hàng ở trạng thái <strong>Đã giao</strong> thành công. Đơn đã hủy không được cộng vào tổng chi tiêu.
            </div>
          </Card>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 gap-3 lg:hidden">
            {initialCustomers.map((cust) => {
              const initials = cust.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(-2)
                .toUpperCase();

              return (
                <Card
                  key={cust.id}
                  className="p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-primary-surface text-primary border border-primary/20 flex items-center justify-center font-bold text-xs shrink-0">
                        {initials || "KH"}
                      </div>
                      <div>
                        <Link
                          href={`/admin/khach-hang/${cust.id}`}
                          className="font-bold text-foreground text-sm hover:underline"
                        >
                          {cust.name}
                        </Link>
                        <a
                          href={`tel:${cust.phoneNormalized}`}
                          className="text-xs text-primary block mt-0.5"
                        >
                          {cust.phoneNormalized}
                        </a>
                      </div>
                    </div>
                    <Button
                      asChild
                      variant="secondary"
                      size="sm"
                    >
                      <Link href={`/admin/khach-hang/${cust.id}`}>
                        Chi tiết
                      </Link>
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground block">Số đơn hàng:</span>
                      <span className="font-semibold text-foreground">{cust.orderCount} đơn</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Tổng chi tiêu:</span>
                      <span className="font-bold text-foreground tabular-nums">
                        {formatCurrency(cust.totalSpent)}
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Trang <strong>{page}</strong> / <strong>{totalPages}</strong> (tổng {total} khách hàng)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page - 1));
                    router.push(`/admin/khach-hang?${params.toString()}`);
                  }}
                  disabled={page <= 1}
                >
                  Trang trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page + 1));
                    router.push(`/admin/khach-hang?${params.toString()}`);
                  }}
                  disabled={page >= totalPages}
                >
                  Trang sau
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

