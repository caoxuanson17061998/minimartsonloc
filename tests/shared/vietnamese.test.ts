import { describe, it, expect } from "vitest";
import { removeVietnameseDiacritics, toSlug } from "@/shared/vietnamese";

describe("removeVietnameseDiacritics", () => {
  it("should remove diacritics and return lowercase text", () => {
    expect(removeVietnameseDiacritics("Nồi chiên không dầu")).toBe("noi chien khong dau");
    expect(removeVietnameseDiacritics("Chảo chống dính đá hoa cương")).toBe("chao chong dinh da hoa cuong");
    expect(removeVietnameseDiacritics("Đồ Dùng Phòng Tắm")).toBe("do dung phong tam");
  });

  it("should handle empty or null values", () => {
    expect(removeVietnameseDiacritics("")).toBe("");
    expect(removeVietnameseDiacritics(null)).toBe("");
    expect(removeVietnameseDiacritics(undefined)).toBe("");
  });
});

describe("toSlug", () => {
  it("should generate clean URL slug", () => {
    expect(toSlug("Nồi chiên không dầu 5.5L")).toBe("noi-chien-khong-dau-55l");
    expect(toSlug("Chảo chống dính & đáy từ (28cm)")).toBe("chao-chong-dinh-day-tu-28cm");
    expect(toSlug("  Đồ gia dụng - Phòng khách  ")).toBe("do-gia-dung-phong-khach");
  });

  it("should handle empty values", () => {
    expect(toSlug("")).toBe("");
    expect(toSlug(null)).toBe("");
  });
});
