import { describe, it, expect } from "vitest";
import { generateOrderCode, isValidOrderCode } from "@/shared/order-code";

describe("generateOrderCode", () => {
  it("should generate order code matching SLyymmdd-xxx format", () => {
    const fixedDate = new Date(2026, 7, 19); // 19 Aug 2026
    expect(generateOrderCode(fixedDate, 1)).toBe("SL260819-001");
    expect(generateOrderCode(fixedDate, 14)).toBe("SL260819-014");
    expect(generateOrderCode(fixedDate, 125)).toBe("SL260819-125");
  });
});

describe("isValidOrderCode", () => {
  it("should validate correctly formatted order codes", () => {
    expect(isValidOrderCode("SL260819-001")).toBe(true);
    expect(isValidOrderCode("SL260819-014")).toBe(true);
    expect(isValidOrderCode("sl260819-001")).toBe(true); // case insensitive
  });

  it("should reject invalid order codes", () => {
    expect(isValidOrderCode("ORD-123")).toBe(false);
    expect(isValidOrderCode("SL26081-001")).toBe(false);
    expect(isValidOrderCode("")).toBe(false);
    expect(isValidOrderCode(null)).toBe(false);
  });
});
