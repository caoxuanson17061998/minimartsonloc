import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/webhooks/sepay/route";
import { paymentService } from "@/modules/payment/payment.service";
import { UnauthorizedError } from "@/shared/errors";
import { NextRequest } from "next/server";

describe("SePay Webhook Route Handler (POST /api/webhooks/sepay)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should return HTTP 200 on successful webhook processing", async () => {
    vi.spyOn(paymentService, "processSepayWebhook").mockResolvedValue({
      success: true,
      message: "Giao dịch đã được ghi nhận thành công.",
    });

    const req = new NextRequest("http://localhost:3000/api/webhooks/sepay", {
      method: "POST",
      headers: {
        Authorization: "Apikey valid-key",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: "tx-1",
        gateway: "MBBank",
        transactionDate: "2026-08-20 12:00:00",
        accountNumber: "0912345678",
        content: "SL260820-001",
        transferType: "in",
        transferAmount: 100000,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it("should return HTTP 401 when authorization is invalid or missing", async () => {
    vi.spyOn(paymentService, "processSepayWebhook").mockRejectedValue(
      new UnauthorizedError("Thiếu thông tin xác thực webhook hoặc API Key không hợp lệ.")
    );

    const req = new NextRequest("http://localhost:3000/api/webhooks/sepay", {
      method: "POST",
      headers: {
        Authorization: "Apikey wrong-key",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error).toContain("xác thực");
  });

  it("should return HTTP 500 when unexpected server/DB error occurs so SePay retries", async () => {
    vi.spyOn(paymentService, "processSepayWebhook").mockRejectedValue(
      new Error("Database connection pool exhausted")
    );

    const req = new NextRequest("http://localhost:3000/api/webhooks/sepay", {
      method: "POST",
      headers: {
        Authorization: "Apikey valid-key",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: "tx-1",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.success).toBe(false);
  });
});
