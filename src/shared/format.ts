/**
 * Format currency to VNĐ standard according to Sonloc Design guidelines.
 * Rule: Always format as `250.000đ` (never 250k or 250,000 VND).
 *
 * @param amount - Amount in VNĐ (integer)
 * @returns Formatted currency string, e.g. "250.000đ"
 */
export function formatVnd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "0đ";
  }

  // Use standard Vietnamese thousand separator (.)
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${formatted}đ`;
}

export const formatVND = formatVnd;
export const formatCurrency = formatVnd;

/**
 * Format percentage discount string, e.g. "-20%"
 */
export function formatDiscountPercent(percent: number): string {
  return `-${Math.round(percent)}%`;
}

/**
 * Format date to Vietnamese format: DD/MM/YYYY
 */
export function formatDate(date: Date | string | number | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

/**
 * Format datetime to Vietnamese format: HH:mm DD/MM/YYYY
 */
export function formatDateTime(date: Date | string | number | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${hours}:${minutes} ${day}/${month}/${year}`;
}
