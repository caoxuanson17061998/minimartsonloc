/**
 * RBAC Capability constants and permission matrix for Minimart Sonloc.
 * Source of truth: docs/architecture.md §8.2
 */

export const CAPABILITIES = {
  XEM_DASHBOARD: "XEM_DASHBOARD",
  XEM_DOANH_THU: "XEM_DOANH_THU",
  QUAN_TRI_CHUNG: "QUAN_TRI_CHUNG",
  XEM_BAO_CAO: "XEM_BAO_CAO",
  QUAN_LY_CAI_DAT: "QUAN_LY_CAI_DAT",
} as const;

export type Capability = (typeof CAPABILITIES)[keyof typeof CAPABILITIES];

export type Role = "OWNER" | "STAFF" | "CUSTOMER";

const ROLE_PERMISSIONS: Record<Role, readonly Capability[]> = {
  OWNER: [
    CAPABILITIES.XEM_DASHBOARD,
    CAPABILITIES.XEM_DOANH_THU,
    CAPABILITIES.QUAN_TRI_CHUNG,
    CAPABILITIES.XEM_BAO_CAO,
    CAPABILITIES.QUAN_LY_CAI_DAT,
  ],
  STAFF: [
    CAPABILITIES.XEM_DASHBOARD,
    CAPABILITIES.QUAN_TRI_CHUNG,
  ],
  CUSTOMER: [],
};

/**
 * Checks if a given role has a specific capability.
 *
 * @param role - User role ('OWNER' | 'STAFF' | 'CUSTOMER')
 * @param capability - The capability being checked
 * @returns true if role is authorized
 */
export function hasPermission(role: Role | null | undefined, capability: Capability): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  return permissions.includes(capability);
}
