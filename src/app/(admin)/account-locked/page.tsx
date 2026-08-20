"use client";

import React from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert, LogOut } from "lucide-react";

export default function AccountLockedPage() {
  const handleSignOut = () => {
    signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-background">
      <div className="w-full max-w-[420px] space-y-6">
        <Card className="border-warning/40 shadow-sm text-center">
          <CardHeader className="space-y-3 pb-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-warning-surface text-warning">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <CardTitle className="text-xl text-foreground font-bold">
              Tài khoản đã bị tạm khóa
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground leading-relaxed">
              Tài khoản nhân viên của bạn hiện đang ở trạng thái bị tạm khóa.
              Vui lòng liên hệ Chủ cửa hàng để được hỗ trợ mở khóa tài khoản.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 border-border text-foreground hover:bg-muted"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
