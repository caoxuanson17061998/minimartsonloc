"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Store, Layers, Search, Phone, Clock, MapPin, ShieldCheck, User, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Category } from "@prisma/client";

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  storePhone?: string;
  storeAddress?: string;
  storeHours?: string;
  storeEmail?: string;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  categories = [],
  storePhone = "0915142012",
  storeAddress = "371 Lý Nhân Tông, Hạc Thành, Thanh Hóa",
  storeHours = "8:00 - 21:30",
  storeEmail = "giadunglocyen@gmail.com",
}: MobileNavDrawerProps) {
  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-xs bg-card h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-250">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
              SL
            </div>
            <span className="font-bold text-base text-primary">Minimart Sonloc</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="w-9 h-9 text-muted-foreground hover:text-foreground"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Scrollable Nav Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Quick links */}
          <div className="space-y-1">
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-primary-surface hover:text-primary transition-colors"
            >
              <Store className="w-4 h-4 text-primary" />
              <span>Trang chủ</span>
            </Link>
            <Link
              href="/san-pham"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-primary-surface hover:text-primary transition-colors"
            >
              <Layers className="w-4 h-4 text-primary" />
              <span>Tất cả sản phẩm</span>
            </Link>
            <Link
              href="/tra-cuu-don-hang"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-primary-surface hover:text-primary transition-colors"
            >
              <Search className="w-4 h-4 text-primary" />
              <span>Tra cứu đơn hàng</span>
            </Link>
            <Link
              href="/tai-khoan"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-primary-surface hover:text-primary transition-colors"
            >
              <User className="w-4 h-4 text-primary" />
              <span>Tài khoản của tôi</span>
            </Link>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">
              Danh mục sản phẩm
            </p>
            <div className="space-y-0.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/danh-muc/${cat.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {cat.imageUrl && (
                      <img
                        src={cat.imageUrl}
                        alt=""
                        className="w-6 h-6 rounded object-cover"
                      />
                    )}
                    <span>{cat.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">›</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Contact & Store details */}
          <div className="pt-4 border-t border-border space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3">
              Liên hệ cửa hàng
            </p>
            <div className="space-y-2 text-xs text-muted-foreground px-3">
              <a
                href={`tel:${storePhone}`}
                className="flex items-center gap-2 text-foreground font-semibold hover:text-primary"
              >
                <Phone className="w-4 h-4 text-primary" />
                <span>Hotline: {storePhone}</span>
              </a>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                <span>{storeAddress}</span>
              </div>
              <a
                href={`mailto:${storeEmail}`}
                className="flex items-center gap-2 text-muted-foreground hover:text-primary"
              >
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>{storeEmail}</span>
              </a>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                <span>Giờ mở cửa: {storeHours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Admin Link */}
        <div className="p-4 border-t border-border bg-muted/30">
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-lg border border-border bg-card text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Đăng nhập Quản trị</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
