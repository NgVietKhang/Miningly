import { describe, expect, it } from 'vitest'
import { fieldText, millions, money, number, percent, tonnes, wholeTonnes } from './format'

describe('en-US display', () => {
  it('groups dollars and tonnes and keeps percentage points', () => {
    expect(money(17812255.74507451)).toBe('17,812,255.75 USD')
    expect(money(2875705.2113926746, true)).toBe('+2,875,705.21 USD')
    expect(tonnes(5000000)).toBe('5,000,000 t')
    expect(tonnes(100000.25)).toBe('100,000.25 t')
    expect(percent(0.65)).toBe('0.65%')
    expect(percent(0.00000001)).toBe('0.00000001%')
    expect(percent(10)).toBe('10%')
  })

  it('shows a sign only for changes that round to at least one cent', () => {
    for (const amount of [-0.00499, -0, 0, 0.00499]) {
      expect(money(amount)).toBe('0.00 USD')
      expect(money(amount, true)).toBe('0.00 USD')
    }
    expect(money(-0.005, true)).toBe('-0.01 USD')
    expect(money(0.005, true)).toBe('+0.01 USD')
  })

  it('keeps the sign consistent across the summary, explanations and CSV preview', () => {
    for (const value of [-0, -0.00499, -0.005, -1.25]) {
      expect(number(value, 2) + ' USD').toBe(money(value))
      expect(millions(value * 1e6)).toBe(number(value, 2))
    }
  })

  it('distinguishes tiny capacity margins and reads whole tonnes aloud', () => {
    expect(tonnes(0)).toBe('0 t')
    expect(tonnes(1e-9)).toBe('<0.00000001 t')
    expect(tonnes(1e-8)).toBe('0.00000001 t')
    expect(wholeTonnes(0)).toBe('0 tonnes')
    expect(wholeTonnes(1)).toBe('1 tonne')
    expect(wholeTonnes(400000)).toBe('400,000 tonnes')
  })

  it('keeps incomplete or invalid edits and removes grouping on focus', () => {
    expect(fieldText(400000, false)).toBe('400,000')
    expect(fieldText(400000, true)).toBe('400000')
    expect(fieldText(0.6600000266666488, true)).toBe('0.6600000266666488')
    expect(fieldText(0.6, false, undefined, 2)).toBe('0.60')
    expect(fieldText(0.65, true, { text: '0,650' })).toBe('0,650')
    expect(fieldText(0.65, false, { text: '0,650' })).toBe('0.65')
    for (const text of ['', '0,', '0.']) {
      expect(fieldText(0.65, false, { text, error: 'Incomplete' })).toBe(text)
    }
  })
})
