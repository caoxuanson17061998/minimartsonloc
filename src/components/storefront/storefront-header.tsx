"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, Phone, ShieldCheck, Clock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "./cart-context";
import { SearchAutocomplete } from "./search-autocomplete";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import type { Category, StoreSettings } from "@prisma/client";

interface StorefrontHeaderProps {
  categories?: Category[];
  settings?: StoreSettings | null;
}

export function StorefrontHeader({ categories = [], settings }: StorefrontHeaderProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const { totalCount } = useCart();
  const pathname = usePathname();

  const storePhone = settings?.phone || "0915142012";
  const storeName = settings?.storeName || "Minimart Sonloc";
  const storeEmail = "giadunglocyen@gmail.com";

  return (
    <>
      {/* Top Banner Bar (Desktop only) */}
      <div className="hidden lg:block bg-primary text-primary-foreground text-xs py-1.5 px-4 border-b border-primary-hover">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href={`tel:${storePhone}`} className="flex items-center gap-1.5 hover:underline">
              <Phone className="w-3 h-3" />
              <span>Hotline tư vấn: <strong className="font-semibold">{storePhone}</strong></span>
            </a>
            <a href={`mailto:${storeEmail}`} className="flex items-center gap-1.5 opacity-90 hover:opacity-100 hover:underline">
              <Mail className="w-3 h-3" />
              <span>{storeEmail}</span>
            </a>
            <span className="flex items-center gap-1.5 opacity-90">
              <Clock className="w-3 h-3" />
              <span>Giờ mở cửa: {settings?.openingHours || "8:00 - 21:30"}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/tra-cuu-don-hang" className="hover:underline opacity-90 hover:opacity-100">
              Tra cứu đơn hàng
            </Link>
            <span className="opacity-40">|</span>
            <Link href="/tai-khoan" className="hover:underline opacity-90 hover:opacity-100">
              Tài khoản
            </Link>
            <span className="opacity-40">|</span>
            <Link href="/login" className="hover:underline opacity-90 hover:opacity-100 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Quản trị</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 w-full bg-card border-b border-border shadow-xs">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 flex items-center justify-between h-16 md:h-18 gap-4">
          {/* Mobile Menu Button */}
          <div className="flex items-center gap-3 md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsDrawerOpen(true)}
              className="w-10 h-10 -ml-2 rounded-xl text-foreground"
              aria-label="Mở menu"
            >
              <Menu className="w-6 h-6" />
            </Button>
          </div>

          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-base shadow-xs group-hover:bg-primary-hover transition-colors">
                SL
              </div>
              <span className="text-xl md:text-2xl font-bold tracking-tight text-primary">
                {storeName}
              </span>
            </Link>
          </div>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-lg mx-6">
            <SearchAutocomplete />
          </div>

          {/* Desktop Navigation Links & Cart */}
          <div className="flex items-center gap-4 md:gap-6">
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
              <Link
                href="/"
                className={`transition-colors hover:text-primary ${
                  pathname === "/" ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Trang chủ
              </Link>
              <Link
                href="/san-pham"
                className={`transition-colors hover:text-primary ${
                  pathname.startsWith("/san-pham") ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Sản phẩm
              </Link>
              <Link
                href="/tra-cuu-don-hang"
                className={`transition-colors hover:text-primary ${
                  pathname.startsWith("/tra-cuu-don-hang") ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Tra cứu đơn
              </Link>
              <Link
                href="/tai-khoan"
                className={`transition-colors hover:text-primary ${
                  pathname.startsWith("/tai-khoan") ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                Tài khoản
              </Link>
            </nav>

            {/* Mobile Search Icon */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchModalOpen(true)}
              className="md:hidden w-10 h-10 rounded-xl text-foreground"
              aria-label="Tìm kiếm sản phẩm"
            >
              <Search className="w-5 h-5" />
            </Button>

            {/* Cart Button with Count Badge */}
            <Link
              href="/gio-hang"
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-foreground hover:bg-muted transition-colors"
              aria-label={`Giỏ hàng (${totalCount} sản phẩm)`}
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 md:w-6 md:h-6 text-foreground" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-accent text-white font-bold text-[11px] min-w-4.5 h-4.5 px-1 rounded-full flex items-center justify-center animate-in zoom-in-50 duration-150 shadow-xs">
                    {totalCount > 99 ? "99+" : totalCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-sm font-semibold">
                Giỏ hàng
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Search Modal Overlay */}
      {isSearchModalOpen && (
        <div className="fixed inset-0 z-50 bg-background flex flex-col p-4 animate-in fade-in duration-150 md:hidden">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1">
              <SearchAutocomplete
                isMobileModal
                onCloseMobileModal={() => setIsSearchModalOpen(false)}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSearchModalOpen(false)}
              className="font-semibold text-muted-foreground hover:text-foreground"
            >
              Đóng
            </Button>
          </div>

          <div className="space-y-4 pt-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Danh mục phổ biến
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/danh-muc/${cat.slug}`}
                  onClick={() => setIsSearchModalOpen(false)}
                  className="px-3 py-1.5 bg-muted rounded-lg text-xs font-medium text-foreground hover:bg-primary-surface hover:text-primary transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        categories={categories}
        storePhone={storePhone}
        storeAddress={settings?.address}
        storeHours={settings?.openingHours}
      />
    </>
  );
}
