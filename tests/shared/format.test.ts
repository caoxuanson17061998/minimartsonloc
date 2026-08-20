import { describe, it, expect } from "vitest";
import { formatVnd, formatDiscountPercent } from "@/shared/format";

describe("formatVnd", () => {
  it("should format standard VND amount with thousands separators and 'đ' suffix", () => {
    expect(formatVnd(250000)).toBe("250.000đ");
    expect(formatVnd(1000000)).toBe("1.000.000đ");
    expect(formatVnd(35000)).toBe("35.000đ");
    expect(formatVnd(0)).toBe("0đ");
  });

  it("should handle null, undefined, and NaN gracefully", () => {
    expect(formatVnd(null)).toBe("0đ");
    expect(formatVnd(undefined)).toBe("0đ");
    expect(formatVnd(NaN)).toBe("0đ");
  });

  it("should round decimal inputs to nearest whole VNĐ", () => {
    expect(formatVnd(250000.4)).toBe("250.000đ");
    expect(formatVnd(250000.6)).toBe("250.001đ");
  });
});

describe("formatDiscountPercent", () => {
  it("should format discount percentage with leading minus and % suffix", () => {
    expect(formatDiscountPercent(20)).toBe("-20%");
    expect(formatDiscountPercent(15.4)).toBe("-15%");
    expect(formatDiscountPercent(50)).toBe("-50%");
  });
});
