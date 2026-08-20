/**
 * Generates an order code in the format: SLyymmdd-xxx
 * Example: SL260819-014 (Date: 2026-08-19, Sequence: 14)
 *
 * @param date - Date of order creation
 * @param sequenceNumber - Sequence number for the day (1-indexed)
 * @returns Standard order code string
 */
export function generateOrderCode(date: Date = new Date(), sequenceNumber: number = 1): string {
  const yy = date.getFullYear().toString().slice(-2);
  const mm = (date.getMonth() + 1).toString().padStart(2, "0");
  const dd = date.getDate().toString().padStart(2, "0");
  const seq = sequenceNumber.toString().padStart(3, "0");

  return `SL${yy}${mm}${dd}-${seq}`;
}

/**
 * Validates whether an order code matches the Sonloc format (e.g. SL260819-014)
 */
export function isValidOrderCode(code: string | null | undefined): boolean {
  if (!code) return false;
  return /^SL\d{6}-\d{3,}$/i.test(code.trim());
}
