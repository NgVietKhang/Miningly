import { millions, quantity } from './shared'

// Use a common USD scale on both sides of zero, including the initial investment.
export function cashAxis(values: number[]) {
  const high = Math.max(0, ...values)
  const low = Math.min(0, ...values)
  const target = Math.max(10_000, (high - low) / 6)
  const magnitude = 10 ** Math.floor(Math.log10(target))
  const step = Math.ceil(target / magnitude) * magnitude
  const above = high === low ? 1 : Math.ceil(high / step)
  const below = high === low ? 1 : Math.ceil(-low / step)
  const intervals = above + below
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => (above - i) * step)
  return {
    ticks,
    zero: (above / intervals) * 100,
    height: (usd: number) => (Math.abs(usd) / (step * intervals)) * 100,
  }
}

// Keep the sign visible even when the value is too small for two decimal places.
export function cashLabel(usd: number, tick = false) {
  if (usd === 0) return tick ? '0' : '0,00'
  const sign = usd < 0 ? '−' : tick ? '' : '+'
  const value = Math.abs(usd)
  if (value >= 999_995_000 || value < 5_000) {
    const compact = (value / 1e6).toExponential(1).replace('.0e', 'e').replace('e+', 'e')
    return sign + compact.replace('.', ',')
  }
  return sign + (tick ? quantity(value / 1e6) : millions(value))
}
