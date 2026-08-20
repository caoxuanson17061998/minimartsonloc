/**
 * Removes Vietnamese diacritics / accents and converts string to lowercase.
 * Used for nameNormalized and unaccented search.
 *
 * @param str - Input text with Vietnamese characters
 * @returns Lowercase string with diacritics removed
 */
export function removeVietnameseDiacritics(str: string | null | undefined): string {
  if (!str) return "";

  let result = str.toLowerCase();

  // Normalize Unicode
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // Custom replacements for Vietnamese specific characters (đ, Đ)
  result = result.replace(/[đĐ]/g, "d");

  return result.trim();
}

export const removeVietnameseTones = removeVietnameseDiacritics;

/**
 * Converts a string into a URL-friendly slug.
 *
 * @param str - Input string
 * @returns Clean slug (e.g. "noi-chien-khong-dau-5l")
 */
export function toSlug(str: string | null | undefined): string {
  if (!str) return "";

  const unaccented = removeVietnameseDiacritics(str);

  return unaccented
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-")         // Replace spaces with hyphens
    .replace(/-+/g, "-")          // Collapse multiple hyphens
    .replace(/^-+|-+$/g, "");     // Trim leading/trailing hyphens
}
