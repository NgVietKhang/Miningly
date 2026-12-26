// Screen formatting only. Reports and saved projects keep the original numbers.
const cents = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}
const dollars = new Intl.NumberFormat('en-US', cents)
const change = new Intl.NumberFormat('en-US', { ...cents, signDisplay: 'exceptZero' })

// Strip the sign only if en-US formatting rounded the entire amount to zero.
function withoutNegativeZero(text: string) {
  return text.replace(/^-0(\.0+)?$/, '0$1')
}

export function quantity(value: number, minimumFractionDigits = 0, maximumFractionDigits = 8) {
  return withoutNegativeZero(
    value.toLocaleString('en-US', { minimumFractionDigits, maximumFractionDigits }),
  )
}

export const number = (value: number, decimals = 0) => quantity(value, decimals, decimals)
export const millions = (value: number) => number(value / 1e6, 2)

export function usd(value: number, signed = false) {
  const amount = (signed ? change : dollars).format(value)
  return withoutNegativeZero(amount)
}

export const money = (value: number, signed = false) => `${usd(value, signed)} USD`

// Fractional capacity margins can fall below the display precision.
export const tonnes = (value: number) =>
  value > 0 && value < 1e-8 ? '<0.00000001 t' : `${quantity(value)} t`

export const wholeTonnes = (value: number) => `${number(value)} ${value === 1 ? 'tonne' : 'tonnes'}`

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
