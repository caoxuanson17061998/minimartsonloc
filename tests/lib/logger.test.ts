import { describe, it, expect, vi } from "vitest";
import { maskPhone, maskEmail, sanitizeLogData, logger } from "@/lib/logger";

describe("Structured Logger & PII Masking (Task 33)", () => {
  it("should correctly mask Vietnamese phone numbers", () => {
    expect(maskPhone("0912345678")).toBe("091***5678");
    expect(maskPhone("0987654321")).toBe("098***4321");
    expect(maskPhone("123")).toBe("***");
  });

  it("should correctly mask email addresses", () => {
    expect(maskEmail("admin@sonloc.vn")).toBe("a***@sonloc.vn");
    expect(maskEmail("staff.account@sonloc.vn")).toBe("s***@sonloc.vn");
    expect(maskEmail("invalid-email")).toBe("***@***");
  });

  it("should sanitize sensitive fields in object structures", () => {
    const rawData = {
      user: {
        name: "Nguyễn Văn A",
        email: "customer@example.com",
        phone: "0912345678",
        password: "plain_test_value",
        passwordHash: "$2b$10$xyz...",
      },
      order: {
        code: "SL260820-001",
        total: 500000,
        token: "secret-token-value",
      },
    };

    const sanitized = sanitizeLogData(rawData);

    expect(sanitized.user.password).toBe("***REDACTED***");
    expect(sanitized.user.passwordHash).toBe("***REDACTED***");
    expect(sanitized.user.phone).toBe("091***5678");
    expect(sanitized.user.email).toBe("c***@example.com");
    expect(sanitized.order.token).toBe("***REDACTED***");
    expect(sanitized.order.code).toBe("SL260820-001");
  });

  it("should log events without crashing", () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    logger.logOrderCreated("SL260820-001", 350000, "COD", "0912345678");
    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
