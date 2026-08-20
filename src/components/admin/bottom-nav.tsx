"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingBag, Package, Warehouse } from "lucide-react";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  pendingOrdersCount?: number;
}

export function AdminBottomNav({ pendingOrdersCount = 0 }: BottomNavProps) {
  const pathname = usePathname();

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
      title: "Tồn kho",
      href: "/admin/ton-kho",
      icon: Warehouse,
    },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border shadow-top px-2 py-1 flex items-center justify-around h-16 safe-area-pb">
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
              "flex flex-col items-center justify-center min-w-[64px] min-h-[48px] px-2 py-1 rounded-lg text-xs font-medium transition-colors relative",
              isActive ? "text-primary font-bold" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <div className="relative">
              <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground")} />
              {item.badge !== undefined && (
                <span className="absolute -top-1.5 -right-2.5 bg-warning text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full min-w-[16px] text-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="mt-1 tracking-tight">{item.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
