/**
 * Format a number as currency based on user preference.
 * If currency is 'USD' and usdToIdr rate is provided, converts from IDR to USD.
 */
export function fmtCurrency(
  amountInIdr: number,
  currency: string = 'IDR',
  usdToIdr: number = 16300
): string {
  if (currency === 'USD') {
    const usdAmount = amountInIdr / usdToIdr
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(usdAmount)
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amountInIdr)
}

/**
 * Format a number directly as the specified currency (no conversion).
 */
export function fmtDirect(amount: number, currency: string = 'IDR'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(amount)
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}
