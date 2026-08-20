"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Store, Users } from "lucide-react";

export function SettingsNavTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      title: "Cửa hàng",
      href: "/admin/cai-dat",
      icon: Store,
      exact: true,
    },
    {
      title: "Nhân viên",
      href: "/admin/cai-dat/nhan-vien",
      icon: Users,
    },
  ];

  return (
    <div className="flex border-b border-border mb-6 gap-6">
      {tabs.map((tab) => {
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);

        const Icon = tab.icon;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "flex items-center gap-2 pb-3 px-1 text-sm font-medium border-b-2 transition-colors relative",
              isActive
                ? "border-primary text-primary font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30"
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
