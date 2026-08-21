import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Home,
  ShoppingBag,
  UtensilsCrossed,
  Flame,
  ChefHat,
  Tv,
  Store,
  Phone,
} from "lucide-react";

export default function NotFound() {
  const suggestedCategories = [
    { name: "Nồi, xoong, chảo", href: "/danh-muc/noi-xoong-chao", icon: Flame },
    { name: "Đồ điện gia dụng", href: "/danh-muc/do-dien-gia-dung", icon: Tv },
    { name: "Bát, đĩa sứ", href: "/danh-muc/bat-dia-su", icon: UtensilsCrossed },
    { name: "Dụng cụ nhà bếp", href: "/danh-muc/dung-cu-nha-bep", icon: ChefHat },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Sleek Standalone Header */}
      <header className="bg-card border-b border-border py-3.5 px-4 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base text-foreground tracking-tight block leading-none">
                Minimart Sơn Lộc
              </span>
              <span className="text-[10px] text-muted-foreground block pt-0.5">
                Đồ gia dụng tiện ích
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="tel:0915142012"
              className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-primary" />
              <span>0915.142.012</span>
            </Link>
            <Button asChild size="sm" variant="outline" className="rounded-lg text-xs">
              <Link href="/">
                <Home className="w-3.5 h-3.5 mr-1" />
                Trang chủ
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main 404 Hero */}
      <main className="flex-1 flex items-center justify-center py-16 px-4">
        <div className="max-w-xl w-full text-center space-y-8">
          {/* Error Illustration & 404 Text */}
          <div className="space-y-3">
            <div className="text-7xl sm:text-9xl font-extrabold text-primary/20 tracking-widest font-heading select-none">
              404
            </div>
            <h1 className="text-xl sm:text-3xl font-bold text-foreground tracking-tight">
              Không tìm thấy trang bạn yêu cầu
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto">
              Địa chỉ trang web có thể đã bị thay đổi, bị xóa hoặc tạm thời không thể truy cập.
              Bạn hãy thử tìm kiếm sản phẩm hoặc quay lại trang chủ nhé.
            </p>
          </div>

          {/* Search Bar */}
          <form action="/san-pham" method="GET" className="max-w-md mx-auto">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-muted-foreground" />
              <Input
                name="q"
                type="text"
                placeholder="Tìm kiếm sản phẩm gia dụng..."
                className="pl-10 pr-24 h-12 rounded-xl border-border bg-card shadow-sm text-sm"
              />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1.5 h-9 px-4 rounded-lg bg-primary text-white hover:bg-primary-hover"
              >
                Tìm kiếm
              </Button>
            </div>
          </form>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="rounded-xl bg-primary text-white hover:bg-primary-hover font-semibold">
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                Về trang chủ
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-xl font-semibold">
              <Link href="/san-pham">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Xem tất cả sản phẩm
              </Link>
            </Button>
          </div>

          {/* Suggestions */}
          <div className="pt-6 border-t border-border space-y-3">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Có thể bạn đang tìm kiếm:
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {suggestedCategories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-medium text-foreground hover:bg-primary-surface hover:text-primary hover:border-primary/30 transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-primary" />
                    <span>{cat.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Sleek Standalone Footer */}
      <footer className="bg-card border-t border-border py-6 px-4 text-center text-xs text-muted-foreground">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 Minimart Sơn Lộc. Bản quyền thuộc về hộ kinh doanh Sơn Lộc.</span>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/" className="hover:underline">Trang chủ</Link>
            <Link href="/san-pham" className="hover:underline">Sản phẩm</Link>
            <Link href="/tra-cuu-don-hang" className="hover:underline">Tra cứu đơn</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
