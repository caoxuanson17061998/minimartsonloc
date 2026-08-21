"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatVnd } from "@/shared/format";
import { getPaymentStatusAction, switchToCodAction } from "@/modules/payment/payment.actions";
import type { CreatePaymentQrResult } from "@/modules/payment/types";
import type { OrderWithDetails } from "@/modules/order/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Copy,
  Check,
  Loader2,
  AlertTriangle,
  Banknote,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

interface SepayWaitingViewProps {
  qrData: CreatePaymentQrResult;
  order: OrderWithDetails;
}

export function SepayWaitingView({ qrData, order }: SepayWaitingViewProps) {
  const router = useRouter();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSwitchingCod, setIsSwitchingCod] = useState(false);
  const [isPaidSuccess, setIsPaidSuccess] = useState(order.paymentStatus === "PAID");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCopy = (field: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Polling payment status every 3 seconds
  useEffect(() => {
    if (isPaidSuccess) return;

    const interval = setInterval(async () => {
      try {
        const res = await getPaymentStatusAction(order.code);
        if (res.success && res.data) {
          if (res.data.isPaid || res.data.paymentStatus === "PAID") {
            setIsPaidSuccess(true);
            clearInterval(interval);
            setTimeout(() => {
              router.push(`/thanh-toan/thanh-cong?code=${order.code}`);
            }, 1500);
          }
        }
      } catch (e) {
        console.error("Polling error:", e);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [order.code, isPaidSuccess, router]);

  // Handle Switch to COD
  const handleSwitchToCod = async () => {
    setIsSwitchingCod(true);
    setErrorMsg(null);
    try {
      const res = await switchToCodAction(order.code);
      if (res.success) {
        router.push(`/thanh-toan/thanh-cong?code=${order.code}`);
      } else {
        setErrorMsg(res.error || "Không thể đổi phương thức sang COD.");
        setIsSwitchingCod(false);
      }
    } catch {
      setErrorMsg("Đã có lỗi xảy ra. Vui lòng thử lại.");
      setIsSwitchingCod(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Top Banner */}
      <Card className="p-6 md:p-8 text-center shadow-xs space-y-3">
        {isPaidSuccess ? (
          <div className="space-y-2 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-success-surface text-success rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-success">Đã nhận được thanh toán!</h1>
            <p className="text-sm text-muted-foreground">
              Đang chuyển hướng tới trang xác nhận đơn hàng...
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-bold text-foreground">
              Quét mã VietQR để thanh toán
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              Mở ứng dụng ngân hàng và quét mã QR bên dưới để hoàn tất đơn hàng{" "}
              <strong className="text-primary">{order.code}</strong>
            </p>
          </div>
        )}

        {/* QR Code Container */}
        <div className="pt-2">
          <div className="relative w-64 h-64 mx-auto bg-card p-3 rounded-2xl border-2 border-primary/30 shadow-md flex items-center justify-center">
            <img
              src={qrData.qrCodeUrl}
              alt={`VietQR ${order.code}`}
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Polling status spinner */}
        {!isPaidSuccess && (
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-primary pt-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>Đang kiểm tra thanh toán tự động...</span>
          </div>
        )}
      </Card>

      {errorMsg && (
        <Alert variant="destructive">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
        </Alert>
      )}

      {/* Bank Account Transfer Details Card */}
      <Card className="shadow-xs">
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="font-bold text-base">
            Thông tin chuyển khoản thủ công
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3 text-sm pt-4">
          {/* Bank */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border">
            <div>
              <span className="text-xs text-muted-foreground block">Ngân hàng:</span>
              <span className="font-bold text-foreground">{qrData.bankName}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy("bank", qrData.bankName)}
              className="h-8 w-8 text-muted-foreground hover:text-primary"
            >
              {copiedField === "bank" ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Account Number */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border">
            <div>
              <span className="text-xs text-muted-foreground block">Số tài khoản:</span>
              <span className="font-mono font-bold text-base text-foreground tracking-wider">
                {qrData.accountNumber}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy("acc", qrData.accountNumber)}
              className="h-8 w-8 text-muted-foreground hover:text-primary"
            >
              {copiedField === "acc" ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Account Holder */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border">
            <div>
              <span className="text-xs text-muted-foreground block">Chủ tài khoản:</span>
              <span className="font-bold text-foreground uppercase">{qrData.accountName}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy("name", qrData.accountName)}
              className="h-8 w-8 text-muted-foreground hover:text-primary"
            >
              {copiedField === "name" ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Transfer Amount */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-primary-surface/60 border border-primary/30">
            <div>
              <span className="text-xs text-muted-foreground block">Số tiền cần chuyển:</span>
              <span className="font-bold text-lg text-primary tabular-nums">
                {formatVnd(qrData.amount)}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy("amount", String(qrData.amount))}
              className="h-8 w-8 text-primary hover:text-primary-hover"
            >
              {copiedField === "amount" ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Transfer Description */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-warning-surface border border-warning/40">
            <div>
              <span className="text-xs font-semibold text-warning block">
                Nội dung chuyển khoản (Bắt buộc):
              </span>
              <span className="font-mono font-bold text-lg text-foreground tracking-wider">
                {qrData.orderCode}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleCopy("code", qrData.orderCode)}
              className="h-8 w-8 text-warning hover:text-warning/80"
            >
              {copiedField === "code" ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Warning Note */}
          <div className="text-xs text-foreground/80 bg-muted/40 p-3 rounded-xl flex items-start gap-2 border border-border mt-2">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <span>
              <strong>Lưu ý quan trọng:</strong> Vui lòng giữ nguyên mã đơn hàng{" "}
              <strong>{qrData.orderCode}</strong> trong nội dung chuyển khoản để hệ thống tự động nhận diện và xác nhận đơn hàng ngay lập tức.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Alternative Actions */}
      <Card className="p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleSwitchToCod}
          disabled={isSwitchingCod || isPaidSuccess}
          className="w-full sm:w-auto gap-2 text-xs md:text-sm font-semibold"
        >
          {isSwitchingCod ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Banknote className="w-4 h-4 text-primary" />
          )}
          <span>Đổi sang thanh toán khi nhận hàng (COD)</span>
        </Button>

        <Button
          asChild
          variant="link"
          className="w-full sm:w-auto text-xs md:text-sm text-muted-foreground hover:text-primary font-semibold"
        >
          <Link href={`/tra-cuu-don-hang?code=${order.code}&phone=${order.phone}`}>
            <span>Xem chi tiết đơn hàng</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}

