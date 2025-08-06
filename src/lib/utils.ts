/**
 * Format a number as Egyptian Pound (جنيه)
 * @param amount - The amount to format
 * @returns Formatted amount with Egyptian Pound symbol
 */
export function formatCurrency(amount: number): string {
  return `${amount.toFixed(2)} EGP`;
} 