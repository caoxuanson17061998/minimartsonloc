import { describe, it, expect } from "vitest";
import { CAPABILITIES, hasPermission } from "@/shared/permissions";

describe("hasPermission", () => {
  it("OWNER should have all capabilities", () => {
    expect(hasPermission("OWNER", CAPABILITIES.XEM_DASHBOARD)).toBe(true);
    expect(hasPermission("OWNER", CAPABILITIES.XEM_DOANH_THU)).toBe(true);
    expect(hasPermission("OWNER", CAPABILITIES.QUAN_TRI_CHUNG)).toBe(true);
    expect(hasPermission("OWNER", CAPABILITIES.XEM_BAO_CAO)).toBe(true);
    expect(hasPermission("OWNER", CAPABILITIES.QUAN_LY_CAI_DAT)).toBe(true);
  });

  it("STAFF should have general management and dashboard, but NOT revenue, reports, or settings", () => {
    expect(hasPermission("STAFF", CAPABILITIES.XEM_DASHBOARD)).toBe(true);
    expect(hasPermission("STAFF", CAPABILITIES.QUAN_TRI_CHUNG)).toBe(true);

    expect(hasPermission("STAFF", CAPABILITIES.XEM_DOANH_THU)).toBe(false);
    expect(hasPermission("STAFF", CAPABILITIES.XEM_BAO_CAO)).toBe(false);
    expect(hasPermission("STAFF", CAPABILITIES.QUAN_LY_CAI_DAT)).toBe(false);
  });

  it("CUSTOMER should have no admin capabilities", () => {
    expect(hasPermission("CUSTOMER", CAPABILITIES.XEM_DASHBOARD)).toBe(false);
    expect(hasPermission("CUSTOMER", CAPABILITIES.QUAN_TRI_CHUNG)).toBe(false);
    expect(hasPermission("CUSTOMER", CAPABILITIES.XEM_BAO_CAO)).toBe(false);
  });

  it("unauthenticated (null/undefined) should have no permissions", () => {
    expect(hasPermission(null, CAPABILITIES.XEM_DASHBOARD)).toBe(false);
    expect(hasPermission(undefined, CAPABILITIES.XEM_DASHBOARD)).toBe(false);
  });
});
