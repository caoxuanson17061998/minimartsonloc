/**
 * Structured JSON Logger for Minimart Sonloc with PII Masking
 */

export type LogLevel = "INFO" | "WARN" | "ERROR";

export interface LogPayload {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  error?: {
    name?: string;
    message?: string;
    stack?: string;
  };
}

/**
 * Che giấu thông tin nhạy cảm: SĐT (0912345678 -> 091***5678)
 */
export function maskPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length < 7) return "***";
  const start = cleaned.slice(0, 3);
  const end = cleaned.slice(-4);
  return `${start}***${end}`;
}

/**
 * Che giấu email (admin@sonloc.vn -> a***@sonloc.vn)
 */
export function maskEmail(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return "***@***";
  const [user, domain] = parts;
  const maskedUser = user.length > 1 ? `${user[0]}***` : "***";
  return `${maskedUser}@${domain}`;
}

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "secret",
  "apikey",
  "authorization",
  "cookie",
]);

/**
 * Đệ quy làm sạch object để che giấu PII
 */
export function sanitizeLogData<T>(data: T): T {
  if (data === null || data === undefined) return data;

  if (typeof data === "string") {
    // Check if looks like a 10-digit Vietnamese phone
    if (/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(data.trim())) {
      return maskPhone(data) as unknown as T;
    }
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeLogData(item)) as unknown as T;
  }

  if (typeof data === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const lowerKey = key.toLowerCase();
      if (SENSITIVE_KEYS.has(lowerKey)) {
        result[key] = "***REDACTED***";
      } else if (lowerKey.includes("phone") && typeof value === "string") {
        result[key] = maskPhone(value);
      } else if (lowerKey.includes("email") && typeof value === "string") {
        result[key] = maskEmail(value);
      } else {
        result[key] = sanitizeLogData(value);
      }
    }
    return result as unknown as T;
  }

  return data;
}

export class Logger {
  private formatLog(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: Error | unknown
  ): string {
    const payload: LogPayload = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };

    if (context) {
      payload.context = sanitizeLogData(context);
    }

    if (error instanceof Error) {
      payload.error = {
        name: error.name,
        message: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      };
    }

    return JSON.stringify(payload);
  }

  info(message: string, context?: Record<string, unknown>) {
    console.log(this.formatLog("INFO", message, context));
  }

  warn(message: string, context?: Record<string, unknown>) {
    console.warn(this.formatLog("WARN", message, context));
  }

  error(message: string, error?: Error | unknown, context?: Record<string, unknown>) {
    console.error(this.formatLog("ERROR", message, context, error));
  }

  // Domain logging helpers
  logOrderCreated(orderCode: string, total: number, paymentMethod: string, customerPhone: string) {
    this.info("Đơn hàng mới đã được tạo", {
      event: "ORDER_CREATED",
      orderCode,
      total,
      paymentMethod,
      customerPhone: maskPhone(customerPhone),
    });
  }

  logOrderStatusChanged(orderCode: string, fromStatus: string, toStatus: string, actor: string) {
    this.info("Trạng thái đơn hàng thay đổi", {
      event: "ORDER_STATUS_CHANGED",
      orderCode,
      fromStatus,
      toStatus,
      actor,
    });
  }

  logPaymentReceived(orderCode: string, provider: string, amount: number, providerRefId: string) {
    this.info("Thanh toán đơn hàng thành công", {
      event: "PAYMENT_RECEIVED",
      orderCode,
      provider,
      amount,
      providerRefId,
    });
  }

  logInventoryChanged(variantId: string, changeQty: number, reason: string, actor?: string) {
    this.info("Tồn kho thay đổi", {
      event: "INVENTORY_CHANGED",
      variantId,
      changeQty,
      reason,
      actor: actor || "SYSTEM",
    });
  }

  logAuthEvent(eventType: "LOGIN_SUCCESS" | "LOGIN_FAILED" | "LOCKED_ACCESS", identifier: string) {
    this.info("Sự kiện xác thực tài khoản", {
      event: `AUTH_${eventType}`,
      identifier: identifier.includes("@") ? maskEmail(identifier) : maskPhone(identifier),
    });
  }
}

export const logger = new Logger();
