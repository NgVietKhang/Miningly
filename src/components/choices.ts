import type { KeyboardEvent } from 'react'

// Keep each button in the Tab order. Arrows are a shortcut within a single group.
export function navigateChoices(event: KeyboardEvent<HTMLElement>, vertical = false) {
  const { key, target } = event
  if (
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    !(target instanceof HTMLButtonElement) ||
    !target.hasAttribute('aria-pressed')
  )
    return

  const previous = vertical ? 'ArrowUp' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : 'ArrowRight'
  if (![previous, next, 'Home', 'End'].includes(key)) return

  event.preventDefault()
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'),
  )
  const index = buttons.indexOf(target)
  const destination =
    key === 'Home'
      ? 0
      : key === 'End'
        ? buttons.length - 1
        : (index + (key === next ? 1 : -1) + buttons.length) % buttons.length
  buttons[destination].focus()
  buttons[destination].click()
}
