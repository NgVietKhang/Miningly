import { useId, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Database, X } from 'lucide-react'
import type { AnnualPlan, MineProject } from '../domain/project'

export interface ProjectView {
  project: MineProject
  selected: AnnualPlan
  selectYear: (year: number) => void
}

export const number = (value: number, decimals = 0) =>
  value.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

export function Brand({ year }: { year: number }) {
  return (
    <Link
      className="brand"
      to={`/?year=${year}`}
      aria-label="Miningly · Trang chủ"
      onClick={() => window.scrollTo(0, 0)}
    >
      <img src="/miningly.svg" width="42" height="34" alt="" />
      Miningly
    </Link>
  )
}

export function SampleLabel() {
  return (
    <span className="sample-label">
      <Database size={14} />
      Dữ liệu giả lập
    </span>
  )
}

export function Years({ project, selected, selectYear }: ProjectView) {
  return (
    <div role="group" aria-label="Chọn năm khai thác" className="years">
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
  children: ReactNode
}

export function Dialog({ trigger, className, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  return (
    <>
      <button className={className} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        {trigger}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={heading}
        onClick={(event) => {
          if (event.target === event.currentTarget) ref.current?.close()
        }}
      >
        <article className="dialog-content">
          <header>
            <h2 id={heading}>{title}</h2>
            <button className="close-button" aria-label="Đóng" onClick={() => ref.current?.close()}>
              <X size={21} />
            </button>
          </header>
          {children}
        </article>
      </dialog>
    </>
  )
}
