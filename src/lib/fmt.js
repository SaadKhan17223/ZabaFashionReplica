// Pure formatting (shared by the browser app and server functions).
export const CURRENCIES = [
  { id: 'PKR', symbol: 'Rs', dp: 0 },
  { id: 'USD', symbol: '$', dp: 2 },
  { id: 'AED', symbol: 'AED', dp: 0 },
  { id: 'SAR', symbol: 'SAR', dp: 0 },
  { id: 'GBP', symbol: '£', dp: 2 },
]

export function fmt(pkr, cur = 'PKR', rates = { PKR: 1 }) {
  const c = CURRENCIES.find((x) => x.id === cur) || CURRENCIES[0]
  const v = pkr * (rates[cur] ?? 1)
  const n = v.toLocaleString('en-US', { minimumFractionDigits: c.dp, maximumFractionDigits: c.dp })
  return c.symbol.length > 1 ? `${c.symbol} ${n}` : `${c.symbol}${n}`
}
