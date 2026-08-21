"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Phone, Lock, User, MapPin, UserPlus, AlertCircle } from "lucide-react";
import { registerCustomerAction } from "@/modules/customer/customer.actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Đăng ký tài khoản
      const res = await registerCustomerAction({
        name: name.trim(),
        phone: phone.trim(),
        password,
        address: address.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error || "Đăng ký không thành công.");
        setLoading(false);
        return;
      }

      // 2. Tự động đăng nhập sau khi đăng ký
      const loginRes = await signIn("credentials", {
        redirect: false,
        phone: phone.trim(),
        password,
      });

      if (loginRes?.error) {
        router.push("/tai-khoan/dang-nhap");
      } else {
        router.push("/tai-khoan");
        router.refresh();
      }
    } catch {
      setError("Đã có lỗi xảy ra trong quá trình đăng ký.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full shadow-xs">
        <CardHeader className="text-center space-y-2 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center mx-auto shadow-xs">
            SL
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Đăng ký tài khoản
          </CardTitle>
          <CardDescription className="text-xs">
            Tạo tài khoản để theo dõi đơn hàng và nhận các ưu đãi hấp dẫn
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-semibold">
                Họ và tên <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
                <Input
                  id="name"
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn An"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold">
                Số điện thoại <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
                <Input
                  id="phone"
                  type="tel"
                  required
                  placeholder="VD: 0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold">
                Mật khẩu <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-placeholder" />
                <Input
                  id="password"
                  type="password"
                  required
                  placeholder="Tối thiểu 6 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address" className="text-xs font-semibold">
                Địa chỉ nhận hàng (tùy chọn)
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-placeholder z-10" />
                <Textarea
                  id="address"
                  rows={2}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full gap-2 shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}</span>
            </Button>
          </form>

          <div className="text-center text-xs text-muted-foreground pt-4 border-t border-border">
            Đã có tài khoản?{" "}
            <Link
              href="/tai-khoan/dang-nhap"
              className="text-primary font-semibold hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

