import React from "react";
import Link from "next/link";
import { Phone, MapPin, Clock, ShieldCheck, Truck, RotateCcw, CheckCircle2, Mail } from "lucide-react";
import type { Category, StoreSettings } from "@prisma/client";

interface StorefrontFooterProps {
  categories?: Category[];
  settings?: StoreSettings | null;
}

export function StorefrontFooter({ categories = [], settings }: StorefrontFooterProps) {
  const storeName = settings?.storeName || "Minimart Sonloc";
  const phone = settings?.phone || "0915142012";
  const address = settings?.address || "371 Lý Nhân Tông, Hạc Thành, Thanh Hóa";
  const openingHours = settings?.openingHours || "8:00 - 21:30 hàng ngày";
  const email = "giadunglocyen@gmail.com";

  return (
    <footer className="bg-card border-t border-border mt-16 text-foreground">
      {/* Value propositions banner */}
      <div className="border-b border-border bg-muted/30">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-surface text-primary flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Giao hàng toàn quốc</p>
              <p className="text-xs text-muted-foreground">Miễn phí ship đơn từ 500k</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-surface text-primary flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Đổi trả trong 7 ngày</p>
              <p className="text-xs text-muted-foreground">Thủ tục nhanh gọn, tiện lợi</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-surface text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Hàng chuẩn chất lượng</p>
              <p className="text-xs text-muted-foreground">Cam kết đồ gia dụng bền đẹp</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-surface text-primary flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Tư vấn tận tâm</p>
              <p className="text-xs text-muted-foreground">Hotline hỗ trợ 8h - 21h30</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
        {/* Col 1: Store info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
              SL
            </div>
            <span className="text-xl font-bold tracking-tight text-primary">{storeName}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Cửa hàng chuyên cung cấp đồ gia dụng, thiết bị nhà bếp, dụng cụ sinh hoạt gia đình tiện ích, an toàn và giá tốt nhất cho mọi nhà.
          </p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors"
            >
              <Phone className="w-4 h-4 text-primary shrink-0" />
              <span>Hotline: {phone}</span>
            </a>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>{email}</span>
            </a>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <span>{openingHours}</span>
            </div>
          </div>
        </div>

        {/* Col 2: Categories */}
        <div className="space-y-3">
          <p className="text-sm font-bold text-foreground">Danh mục sản phẩm</p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/danh-muc/${cat.slug}`}
                  className="hover:text-primary hover:underline transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/san-pham" className="text-primary font-semibold hover:underline">
                Xem tất cả danh mục &rarr;
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Customer Care & Policy */}
        <div className="space-y-3">
          <p className="text-sm font-bold text-foreground">Hỗ trợ khách hàng</p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link href="/tra-cuu-don-hang" className="hover:text-primary hover:underline transition-colors">
                Tra cứu tình trạng đơn hàng
              </Link>
            </li>
            <li>
              <Link href="/san-pham" className="hover:text-primary hover:underline transition-colors">
                Hướng dẫn mua hàng online
              </Link>
            </li>
            <li>
              <span className="text-foreground/80 font-medium">Chính sách giao hàng:</span>
              <p className="mt-0.5 leading-relaxed text-[11px]">
                {settings?.shippingPolicy || "Giao hàng toàn quốc trong 2-4 ngày làm việc. Miễn phí vận chuyển cho đơn hàng từ 500.000đ."}
              </p>
            </li>
            <li>
              <span className="text-foreground/80 font-medium">Chính sách đổi trả:</span>
              <p className="mt-0.5 leading-relaxed text-[11px]">
                {settings?.returnPolicy || "Đổi trả miễn phí trong 7 ngày nếu lỗi từ nhà sản xuất."}
              </p>
            </li>
          </ul>
        </div>

        {/* Col 4: Trust Badge */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-foreground">Chứng nhận & Thanh toán</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Hỗ trợ thanh toán tiền mặt khi nhận hàng (COD) và chuyển khoản ngân hàng quét mã VietQR tự động qua SePay.
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-2 bg-muted/60 border border-border rounded-xl">
            <ShieldCheck className="w-5 h-5 text-success shrink-0" />
            <div className="text-[11px]">
              <span className="font-semibold text-foreground block">Đã thông báo</span>
              <span className="text-muted-foreground">Bộ Công Thương</span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-border bg-muted/20 py-5 text-center text-xs text-muted-foreground">
        <div className="max-w-[1280px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>&copy; {new Date().getFullYear()} {storeName}. Tất cả các quyền được bảo lưu.</p>
          <p>Nền tảng thương mại điện tử đồ gia dụng tiện lợi & tin cậy.</p>
        </div>
      </div>
    </footer>
  );
}
