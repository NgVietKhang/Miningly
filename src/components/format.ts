// Screen formatting only. Reports and saved projects keep the original numbers.
const cents = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}
const dollars = new Intl.NumberFormat('en-US', cents)
const change = new Intl.NumberFormat('en-US', { ...cents, signDisplay: 'exceptZero' })
export function quantity(value: number, minimumFractionDigits = 0, maximumFractionDigits = 8) {
  return value.toLocaleString('en-US', { minimumFractionDigits, maximumFractionDigits })
}

export const number = (value: number, decimals = 0) => quantity(value, decimals, decimals)
export const millions = (value: number) => number(value === 0 ? 0 : value / 1e6, 2)

export function money(value: number, signed = false) {
  const amount = (signed ? change : dollars).format(value)
  return `${amount === '-0.00' ? '0.00' : amount} USD`
}

export const tonnes = (value: number) => `${quantity(value)} t`
// Inputs are already percentages, e.g. 0.65 means 0.65% Cu.
export const percent = (value: number) => `${quantity(value)}%`

export function fieldText(
  value: number,
  focused: boolean,
  edit?: { text: string; error?: string },
  minimumFractionDigits = 0,
) {
  if (edit && (focused || edit.error)) return edit.text
  return value.toLocaleString('en-US', {
    minimumFractionDigits,
    maximumFractionDigits: 20,
    useGrouping: !focused,
  })
}
