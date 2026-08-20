"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Warehouse,
  Users,
  Tag,
  BarChart3,
  Settings,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SidebarProps {
  role?: string;
  pendingOrdersCount?: number;
}

export function AdminSidebar({ role = "STAFF", pendingOrdersCount = 0 }: SidebarProps) {
  const pathname = usePathname();
  const isOwner = role === "OWNER";

  const navItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "Đơn hàng",
      href: "/admin/don-hang",
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    {
      title: "Sản phẩm",
      href: "/admin/san-pham",
      icon: Package,
    },
    {
      title: "Danh mục",
      href: "/admin/danh-muc",
      icon: FolderTree,
    },
    {
      title: "Tồn kho",
      href: "/admin/ton-kho",
      icon: Warehouse,
    },
    {
      title: "Khách hàng",
      href: "/admin/khach-hang",
      icon: Users,
    },
    {
      title: "Khuyến mãi",
      href: "/admin/khuyen-mai",
      icon: Tag,
    },
    {
      title: "Banner",
      href: "/admin/banner",
      icon: Store,
    },
    ...(isOwner
      ? [
          {
            title: "Báo cáo",
            href: "/admin/bao-cao",
            icon: BarChart3,
          },
          {
            title: "Cài đặt",
            href: "/admin/cai-dat",
            icon: Settings,
          },
        ]
      : []),
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border z-30">
      {/* Brand / Logo */}
      <div className="h-16 flex items-center px-6 border-b border-border gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold text-foreground text-base tracking-tight block">
            Minimart Sơn Lộc
          </span>
          <span className="text-xs text-muted-foreground block">
            {isOwner ? "Chủ cửa hàng (OWNER)" : "Nhân viên (STAFF)"}
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative",
                isActive
                  ? "bg-primary-surface text-primary font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground")} />
                <span>{item.title}</span>
              </div>

              {item.badge !== undefined && (
                <Badge variant="warning" className="px-2 py-0.5 text-xs font-bold rounded-full">
                  {item.badge}
                </Badge>
              )}

              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-border text-xs text-muted-foreground flex items-center justify-between">
        <span>Phiên bản 1.0</span>
        <span className="inline-flex items-center gap-1.5 text-success font-medium">
          <span className="w-2 h-2 rounded-full bg-success" />
          Hệ thống sẵn sàng
        </span>
      </div>
    </aside>
  );
}
