import { navigateChoices } from './choices'
import { Fragment, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Database, X } from 'lucide-react'
import type { AnnualResult, CalculatedProject } from '../domain/production'

export interface ProjectView {
  project: CalculatedProject
  selected: AnnualResult
  selectYear: (year: number) => void
}

export const number = (value: number, decimals = 0) =>
  value.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

// Keep fractional grades, rates and results visible without showing floating-point noise.
export const quantity = (value: number, minDecimals = 0) =>
  value.toLocaleString('vi-VN', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: 8,
  })

export const millions = (value: number) => number(value === 0 ? 0 : value / 1e6, 2)

export const formatStrippingRatio = (ratio: number | null) =>
  ratio === null ? '—' : `${number(ratio, 2)} t/t`

export function Brand({ year }: { year: number }) {
  return (
    <Link
      className="brand"
      to={`/?year=${year}`}
      aria-label="Miningly · Trang chủ"
      onClick={() => window.scrollTo(0, 0)}
    >
      <img src={import.meta.env.BASE_URL + 'miningly.svg'} width="42" height="34" alt="" />
      Miningly
    </Link>
  )
}

export function SampleLabel({ label = 'Dữ liệu giả lập' }: { label?: string }) {
  return (
    <span className="sample-label">
      <Database size={14} />
      {label}
    </span>
  )
}

export function Years({ project, selected, selectYear }: ProjectView) {
  return (
    <div role="group" aria-label="Chọn năm khai thác" className="years" onKeyDown={navigateChoices}>
      {project.schedule.map(({ year }) => (
        <button
          key={year}
          type="button"
          aria-pressed={year === selected.year}
          onClick={() => selectYear(year)}
        >
          Năm {year}
        </button>
      ))}
    </div>
  )
}

interface DialogProps {
  trigger: ReactNode
  className: string
  title: string
  headerExtra?: ReactNode
  lazy?: boolean
  lang?: string
  closeLabel?: string
  children: ReactNode
}

export function Dialog({
  trigger,
  className,
  title,
  headerExtra,
  children,
  lazy,
  lang,
  closeLabel = 'Đóng',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [session, setSession] = useState(0)

  function openDialog(event: MouseEvent<HTMLButtonElement>) {
    // Also give showModal a return target on browsers that don't focus tapped buttons.
    event.currentTarget.focus({ preventScroll: true })
    if (lazy) setSession((previous) => previous + 1)
    ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }

  return (
    <>
      <button lang={lang} className={className} aria-haspopup="dialog" onClick={openDialog}>
        {trigger}
      </button>
      <dialog
        lang={lang}
        ref={ref}
        aria-labelledby={heading}
        onClose={(event) => {
          // A queued close event can arrive after the next showModal().
          if (!event.currentTarget.open) setSession(0)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) ref.current?.close()
        }}
      >
        <article className="dialog-content">
          <header>
            <div className="dialog-title">
              <h2 id={heading}>{title}</h2>
              <button
                className="close-button"
                aria-label={closeLabel}
                onClick={() => ref.current?.close()}
              >
                <X size={21} />
              </button>
            </div>
            {headerExtra}
          </header>
          {!lazy ? children : session > 0 && <Fragment key={session}>{children}</Fragment>}
        </article>
      </dialog>
    </>
  )
}
