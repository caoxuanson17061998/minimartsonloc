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
  X,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  role?: string;
  userName?: string;
  userEmail?: string;
  pendingOrdersCount?: number;
}

export function AdminMobileDrawer({
  open,
  onClose,
  role = "STAFF",
  userName = "Quản trị viên",
  userEmail = "admin@sonloc.vn",
  pendingOrdersCount = 0,
}: MobileDrawerProps) {
  const pathname = usePathname();
  const isOwner = role === "OWNER";

  if (!open) return null;

  const navItems = [
    { title: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { title: "Đơn hàng", href: "/admin/don-hang", icon: ShoppingBag, badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined },
    { title: "Sản phẩm", href: "/admin/san-pham", icon: Package },
    { title: "Danh mục", href: "/admin/danh-muc", icon: FolderTree },
    { title: "Tồn kho", href: "/admin/ton-kho", icon: Warehouse },
    { title: "Khách hàng", href: "/admin/khach-hang", icon: Users },
    { title: "Khuyến mãi", href: "/admin/khuyen-mai", icon: Tag },
    { title: "Banner", href: "/admin/banner", icon: Store },
    ...(isOwner
      ? [
          { title: "Báo cáo", href: "/admin/bao-cao", icon: BarChart3 },
          { title: "Cài đặt", href: "/admin/cai-dat", icon: Settings },
        ]
      : []),
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer Panel */}
      <div className="relative w-4/5 max-w-xs bg-card h-full shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-200">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm block">Minimart Sơn Lộc</span>
              <span className="text-xs text-muted-foreground block">{isOwner ? "Chủ shop" : "Nhân viên"}</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* User profile preview */}
        <div className="px-4 py-3 bg-muted/40 border-b border-border">
          <div className="text-xs text-muted-foreground">Tài khoản đăng nhập</div>
          <div className="text-sm font-semibold text-foreground truncate">{userName}</div>
          <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary-surface text-primary font-bold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground")} />
                  <span>{item.title}</span>
                </div>
                {item.badge !== undefined && (
                  <Badge variant="warning" className="text-xs px-2 py-0.5">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div className="p-4 border-t border-border">
          <Button asChild variant="outline" className="w-full justify-start text-destructive hover:bg-destructive-surface hover:text-destructive">
            <Link href="/api/auth/signout">
              <LogOut className="w-4 h-4 mr-2" />
              Đăng xuất
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
