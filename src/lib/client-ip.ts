import { headers } from "next/headers";

/**
 * Extract client IP from incoming Next.js request headers.
 */
export async function getClientIp(): Promise<string> {
  try {
    const headersList = await headers();
    return (
      headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headersList.get("x-real-ip") ||
      "unknown"
    );
  } catch {
    return "unknown";
  }
}
