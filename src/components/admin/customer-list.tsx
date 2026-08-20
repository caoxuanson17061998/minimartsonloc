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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-surface text-primary border border-primary/20">
              {total} khách hàng
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Danh sách khách hàng tự động gộp theo số điện thoại và lịch sử chi tiêu
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-3 rounded-2xl border border-border">
        <form onSubmit={handleSearch} className="flex-1 w-full flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
            <input
              type="text"
              placeholder="Tìm theo họ tên hoặc số điện thoại..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-placeholder"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  const params = new URLSearchParams(searchParams.toString());
                  params.delete("search");
                  router.push(`/admin/khach-hang?${params.toString()}`);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-placeholder hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary-hover transition-colors shrink-0"
          >
            Tìm kiếm
          </button>
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sắp xếp:</span>
          <select
            value={currentSort}
            onChange={handleSortChange}
            className="px-3 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          >
            <option value="total_spent_desc">Chi tiêu nhiều nhất</option>
            <option value="orders_desc">Đơn hàng nhiều nhất</option>
            <option value="created_desc">Mới nhất</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      {initialCustomers.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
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
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-card rounded-2xl border border-border overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Khách hàng</th>
                    <th className="py-3.5 px-4">Số điện thoại</th>
                    <th className="py-3.5 px-4">Số đơn hàng</th>
                    <th className="py-3.5 px-4">
                      <span>Tổng chi tiêu</span>
                      <span className="text-[10px] text-muted-foreground lowercase block font-normal">
                        (chỉ tính đơn Đã giao)
                      </span>
                    </th>
                    <th className="py-3.5 px-4">Đơn gần nhất</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {initialCustomers.map((cust) => {
                    const initials = cust.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(-2)
                      .toUpperCase();

                    return (
                      <tr
                        key={cust.id}
                        className="hover:bg-muted/30 transition-colors group"
                      >
                        {/* Tên */}
                        <td className="py-4 px-4">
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
                        </td>

                        {/* SĐT */}
                        <td className="py-4 px-4">
                          <a
                            href={`tel:${cust.phoneNormalized}`}
                            className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{cust.phoneNormalized}</span>
                          </a>
                        </td>

                        {/* Số đơn */}
                        <td className="py-4 px-4 font-medium text-foreground">
                          {cust.orderCount} đơn
                        </td>

                        {/* Tổng chi tiêu */}
                        <td className="py-4 px-4 font-bold text-foreground tabular-nums">
                          {formatCurrency(cust.totalSpent)}
                        </td>

                        {/* Đơn gần nhất */}
                        <td className="py-4 px-4 text-muted-foreground text-xs">
                          {cust.lastOrderDate ? formatDateTime(cust.lastOrderDate) : "—"}
                        </td>

                        {/* Thao tác */}
                        <td className="py-4 px-4 text-right">
                          <Link
                            href={`/admin/khach-hang/${cust.id}`}
                            className="px-3 py-1.5 bg-muted hover:bg-primary-surface hover:text-primary text-foreground text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Chi tiết</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-muted/30 border-t border-border text-xs text-muted-foreground">
              * <strong>Quy tắc tính toán:</strong> Tổng chi tiêu của khách hàng chỉ tính các đơn hàng ở trạng thái <strong>Đã giao</strong> thành công. Đơn đã hủy không được cộng vào tổng chi tiêu.
            </div>
          </div>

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
                <div
                  key={cust.id}
                  className="bg-card p-4 rounded-2xl border border-border space-y-3 shadow-xs"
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
                    <Link
                      href={`/admin/khach-hang/${cust.id}`}
                      className="px-3 py-1.5 bg-muted text-xs font-semibold rounded-xl"
                    >
                      Chi tiết
                    </Link>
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
                </div>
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
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page - 1));
                    router.push(`/admin/khach-hang?${params.toString()}`);
                  }}
                  disabled={page <= 1}
                  className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-medium hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Trang trước
                </button>
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", String(page + 1));
                    router.push(`/admin/khach-hang?${params.toString()}`);
                  }}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-medium hover:bg-muted disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
