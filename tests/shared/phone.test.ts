import { describe, it, expect } from "vitest";
import { normalizePhone, isValidVietnamPhone } from "@/shared/phone";

describe("normalizePhone", () => {
  it("should normalize +84 prefix to leading 0", () => {
    expect(normalizePhone("+84912345678")).toBe("0912345678");
    expect(normalizePhone("+84381234567")).toBe("0381234567");
  });

  it("should normalize 84 prefix (without +) to leading 0", () => {
    expect(normalizePhone("84912345678")).toBe("0912345678");
  });

  it("should strip dots, spaces, hyphens", () => {
    expect(normalizePhone("0987.654.321")).toBe("0987654321");
    expect(normalizePhone("0987 654 321")).toBe("0987654321");
    expect(normalizePhone("0987-654-321")).toBe("0987654321");
    expect(normalizePhone(" +84 987.654-321 ")).toBe("0987654321");
  });

  it("should handle empty or null values", () => {
    expect(normalizePhone("")).toBe("");
    expect(normalizePhone(null)).toBe("");
    expect(normalizePhone(undefined)).toBe("");
  });
});

describe("isValidVietnamPhone", () => {
  it("should validate standard 10-digit Vietnamese numbers", () => {
    expect(isValidVietnamPhone("0912345678")).toBe(true);
    expect(isValidVietnamPhone("0381234567")).toBe(true);
    expect(isValidVietnamPhone("0561234567")).toBe(true);
    expect(isValidVietnamPhone("0771234567")).toBe(true);
    expect(isValidVietnamPhone("0891234567")).toBe(true);
    expect(isValidVietnamPhone("+84 912.345.678")).toBe(true);
  });

  it("should reject invalid phone numbers", () => {
    expect(isValidVietnamPhone("0123456789")).toBe(false); // 01 is old prefix
    expect(isValidVietnamPhone("091234567")).toBe(false); // only 9 digits
    expect(isValidVietnamPhone("091234567890")).toBe(false); // 12 digits
    expect(isValidVietnamPhone("abc")).toBe(false);
    expect(isValidVietnamPhone("")).toBe(false);
    expect(isValidVietnamPhone(null)).toBe(false);
  });
});
