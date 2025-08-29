// Utility to format cents to dollars with a $ sign
export function formatCentsToDollars(cents: number): string {
  if (typeof cents !== 'number' || isNaN(cents)) return '$0.00'
  return `$${(cents / 100).toFixed(2)}`
}