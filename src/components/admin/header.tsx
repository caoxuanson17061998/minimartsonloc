"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHeaderProps {
  onOpenMobileMenu: () => void;
  userName?: string;
  userRole?: string;
  storePhone?: string;
}

export function AdminHeader({
  onOpenMobileMenu,
  userName = "Quản trị viên",
  userRole = "STAFF",
  storePhone = "0915.142.012",
}: AdminHeaderProps) {
  const pathname = usePathname();

  // Generate breadcrumb from pathname
  const getBreadcrumbs = () => {
    const segments = pathname.split("/").filter(Boolean);
    const crumbs = [{ title: "Trang chủ", href: "/admin" }];

    if (segments.length > 1) {
      const section = segments[1];
      const titles: Record<string, string> = {
        "don-hang": "Đơn hàng",
        "san-pham": "Sản phẩm",
        "danh-muc": "Danh mục",
        "ton-kho": "Tồn kho",
        "khach-hang": "Khách hàng",
        "khuyen-mai": "Khuyến mãi",
        "banner": "Banner",
        "bao-cao": "Báo cáo",
        "cai-dat": "Cài đặt",
        "tao-moi": "Thêm mới",
        "nhan-vien": "Nhân viên",
      };

      crumbs.push({
        title: titles[section] || section,
        href: `/admin/${section}`,
      });

      if (segments.length > 2) {
        const sub = segments[2];
        crumbs.push({
          title: titles[sub] || sub,
          href: `/admin/${section}/${sub}`,
        });
      }
    }

    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 bg-card border-b border-border sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6">
      {/* Left side: Hamburger on mobile, Breadcrumbs on desktop */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 h-10 w-10 min-w-[44px] min-h-[44px]"
        >
          <Menu className="w-5 h-5" />
          <span className="sr-only">Mở menu</span>
        </Button>

        {/* Desktop Breadcrumbs */}
        <nav className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.href + idx}>
              {idx > 0 && <ChevronRight className="w-4 h-4 text-placeholder" />}
              {idx === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-foreground">{crumb.title}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-primary transition-colors">
                  {crumb.title}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Mobile Page Title */}
        <div className="lg:hidden font-bold text-foreground truncate max-w-[200px]">
          {breadcrumbs[breadcrumbs.length - 1]?.title || "Quản trị"}
        </div>
      </div>

      {/* Right side: Hotline, Profile, Logout */}
      <div className="flex items-center gap-3 sm:gap-4">
        <a
          href={`tel:${storePhone}`}
          className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary bg-muted px-3 py-1.5 rounded-full"
        >
          <Phone className="w-3.5 h-3.5 text-primary" />
          <span>Hotline: {storePhone}</span>
        </a>

        <div className="flex items-center gap-2 pl-2 sm:border-l sm:border-border">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-semibold text-foreground block truncate max-w-[140px]">
              {userName}
            </span>
            <span className="text-[11px] text-muted-foreground block">
              {userRole === "OWNER" ? "Chủ cửa hàng" : "Nhân viên"}
            </span>
          </div>

          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex h-9 px-3">
            <Link href="/api/auth/signout">
              <LogOut className="w-4 h-4 mr-1.5 text-muted-foreground" />
              <span>Thoát</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
