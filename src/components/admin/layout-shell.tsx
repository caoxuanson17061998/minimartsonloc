"use client";

import * as React from "react";
import { AdminSidebar } from "./sidebar";
import { AdminBottomNav } from "./bottom-nav";
import { AdminHeader } from "./header";
import { AdminMobileDrawer } from "./mobile-drawer";

interface AdminLayoutShellProps {
  children: React.ReactNode;
  actor: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
  pendingOrdersCount?: number;
}

export function AdminLayoutShell({
  children,
  actor,
  pendingOrdersCount = 0,
}: AdminLayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Desktop Sidebar */}
      <AdminSidebar
        role={actor.role}
        pendingOrdersCount={pendingOrdersCount}
      />

      {/* Mobile Slide-out Drawer */}
      <AdminMobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        role={actor.role}
        userName={actor.name ?? "Quản trị viên"}
        userEmail={actor.email ?? "admin@sonloc.vn"}
        pendingOrdersCount={pendingOrdersCount}
      />

      {/* Main Content Layout (with left offset for desktop sidebar) */}
      <div className="lg:pl-64 flex flex-col flex-1 pb-16 lg:pb-0">
        {/* Top Header */}
        <AdminHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userName={actor.name ?? "Quản trị viên"}
          userRole={actor.role}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <AdminBottomNav pendingOrdersCount={pendingOrdersCount} />
    </div>
  );
}
