/**
 * Format currency values
 * @param value - Numeric value to format
 * @returns Formatted currency string
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage values
 * @param value - Numeric value to format
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Format year values
 * @param year - Year number to format
 * @returns Formatted year string
 */
export function formatYear(year: number): string {
  return `Year ${year}`;
}

/**
 * Truncate long numbers for display
 * @param value - Numeric value to truncate
 * @param decimals - Number of decimal places
 * @returns Truncated number string
 */
export function truncateNumber(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}
