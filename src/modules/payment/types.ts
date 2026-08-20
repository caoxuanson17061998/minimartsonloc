import type { PaymentTransaction } from "@prisma/client";

export type { PaymentTransaction };

export interface CreatePaymentQrResult {
  qrCodeUrl: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  orderCode: string;
}
