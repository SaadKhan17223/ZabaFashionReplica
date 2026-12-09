import { useUI, useDB } from './store'
import { fmt, CURRENCIES } from './fmt'
export { fmt, CURRENCIES }

export function useMoney() {
  const cur = useUI((s) => s.currency)
  const rates = useDB((s) => s.settings.currencyRates)
  return (pkr) => fmt(pkr, cur, rates)
}
