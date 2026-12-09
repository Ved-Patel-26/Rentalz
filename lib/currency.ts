export const CURRENCY = 'INR'

const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 0,
})

/** Formats a whole-rupee amount, e.g. 28000 -> "₹28,000". */
export function formatINR(amount: number): string {
  return formatter.format(Number.isFinite(amount) ? amount : 0)
}
