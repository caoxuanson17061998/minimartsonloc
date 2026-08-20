/**
 * Normalizes Vietnamese phone number into standard format (e.g. 0912345678).
 * Strips whitespace, dots, hyphens, and converts '+84' or '84' prefix to '0'.
 *
 * @param phone - Raw phone input
 * @returns Normalized phone string with leading 0
 */
export function normalizePhone(phone: string | null | undefined): string {
  if (!phone) return "";

  // Strip all non-digit characters except leading plus
  let cleaned = phone.trim().replace(/[\s.-]/g, "");

  // Convert +84 or 84 prefix to 0
  if (cleaned.startsWith("+84")) {
    cleaned = "0" + cleaned.slice(3);
  } else if (cleaned.startsWith("84") && cleaned.length >= 11) {
    cleaned = "0" + cleaned.slice(2);
  }

  return cleaned;
}

/**
 * Validates whether a phone number matches valid Vietnamese mobile network prefixes (10 digits starting with 03, 05, 07, 08, 09).
 *
 * @param phone - Phone number to validate (raw or normalized)
 * @returns true if valid Vietnamese mobile number
 */
export function isValidVietnamPhone(phone: string | null | undefined): boolean {
  if (!phone) return false;
  const normalized = normalizePhone(phone);
  // Vietnamese phone regex: starts with 03, 05, 07, 08, 09 followed by 8 digits
  const vietnamesePhoneRegex = /^(03|05|07|08|09)\d{8}$/;
  return vietnamesePhoneRegex.test(normalized);
}
