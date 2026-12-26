import { useId } from 'react'
import { Check, LockKeyhole, LockKeyholeOpen, Pickaxe } from 'lucide-react'
import { navigateChoices } from '../components/choices'
import { tonnes, number } from '../components/format'
import type { LabPackage, LabYear } from '../data/sequencing'
import type { PackageId } from '../domain/study2'
import './sequencing.css'

// Coordinates describe the schematic only. The five polygons share their contacts.
const shapes = {
  L: [5, 40, 30, 40, '0,0 100,0 100,91 75,100 19,82'],
  WH: [35, 10, 31, 40, '0,75 9,75 15,45 26,45 34,0 100,0 100,90 54,100 0,90'],
  WM: [66, 10, 30, 40, '0,0 80,0 88,26 100,26 100,85 51,100 0,90'],
  H: [35, 46, 31, 45, '0,0 54,8.89 100,0 100,84 53,100 0,75'],
  M: [66, 44, 30, 45, '0,4.44 51,13.33 100,0 92,77 34,98 0,88.44'],
} as const

function activity(p: LabPackage) {
  return p.active ? 'Mined this year' : p.start
}

export function material(p: LabPackage) {
  return p.material === 'ore' ? 'Ore · ' + number(p.cu_grade_pct, 2) + '% Cu' : 'Waste'
}

function Rock({ prefix }: { prefix: string }) {
  return (
    <svg className="lab-rock" viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={prefix + '-grid'} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="#ccd9cf" fill="none" />
        </pattern>
        <pattern id={prefix + '-ore'} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#ffad69" />
          <path d="M1 2l2 1m4 4 1 2" stroke="#aa5118" strokeWidth="1.5" />
        </pattern>
        <pattern id={prefix + '-waste'} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#b6ced0" />
          <path d="M-1 1l2 -2M0 10L10 0M9 11l2 -2" stroke="#63878b" />
        </pattern>
        <pattern id={prefix + '-empty'} width="13" height="13" patternUnits="userSpaceOnUse">
          <rect width="13" height="13" fill="#faf9f3" />
          <path d="M5 5l4 4m0 -4L5 9" stroke="#b7c5bd" />
        </pattern>
      </defs>
      <rect width="600" height="320" fill={`url(#${prefix}-grid)`} />
      <path d="M0 96H17L30 128H210L273 32H540L576 65H600V320H0Z" fill="#d8dfce" />
      <g fill="none" stroke="#94aa9c" strokeWidth="1.3">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            transform={`translate(0 ${i * 15})`}
            d="M0 125Q67 168 183 153T385 170T600 132"
          />
        ))}
        <path d="M0 96H17L30 128H210 M576 65H600" stroke="var(--forest)" strokeWidth="3" />
      </g>
    </svg>
  )
}

export interface SectionProps {
  row: LabYear
  item: LabPackage
  select: (id: PackageId) => void
}

export function MineSection({ row, item, select }: SectionProps) {
  const prefix = useId()
  return (
    <figure className="lab-section">
      <figcaption>
        <strong>Section A–A′</strong>
        <span>Schematic · Not to scale</span>
      </figcaption>
      <div
        className="lab-drawing"
        role="group"
        aria-label="Select a package in the cross-section"
        onKeyDown={navigateChoices}
      >
        <Rock prefix={prefix} />
        {row.packages.map((p) => {
          const [left, top, width, height, points] = shapes[p.id]
          const past = p.start === 'Previously mined'
          const Icon = past
            ? Check
            : p.active
              ? Pickaxe
              : p.start === 'Covered'
                ? LockKeyhole
                : LockKeyholeOpen
          return (
            <button
              key={p.id}
              aria-pressed={item.id === p.id}
              onClick={() => select(p.id)}
              data-package={p.id}
              style={{ left: left + '%', top: top + '%', width: width + '%', height: height + '%' }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polygon
                  points={points}
                  fill={`url(#${prefix}-${past ? 'empty' : p.material})`}
                  stroke="var(--forest)"
                  strokeWidth={p.active ? 3 : 1.5}
                  strokeDasharray={past ? '6 5' : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span className="lab-tag">
                <strong>
                  <Icon size={16} aria-hidden="true" />
                  {p.id}
                </strong>
                {activity(p)}
              </span>
              <span className="sr-only">
                {p.active ? ' · Available at start' : ''} · {material(p)} · {tonnes(p.tonnes)}
              </span>
            </button>
          )
        })}
      </div>
      <div className="lab-key">
        <span>Ore</span>
        <span>Waste</span>
        <span>Select a package to inspect it.</span>
      </div>
    </figure>
  )
}

// Read-only sections show access before any work in the selected year.
export function StartSection({
  row,
  highlight,
}: {
  row: LabYear
  highlight?: { ore: PackageId; cover: PackageId }
}) {
  const prefix = useId()
  const label = highlight
    ? `Waste ${highlight.cover} still covers ore ${highlight.ore} at the start of Year ${row.year}`
    : row.packages.map((p) => p.id + ' ' + p.start).join(', ')
  return (
    <div className="lab-drawing" role="img" aria-label={label}>
      <Rock prefix={prefix} />
      {row.packages.map((p) => {
        const [left, top, width, height, points] = shapes[p.id]
        const visible = !highlight || p.id === highlight.ore || p.id === highlight.cover
        const past = !highlight && p.start === 'Previously mined'
        const fill = past ? 'empty' : p.material
        return (
          <div
            key={p.id}
            className="lab-layer"
            style={{ left: left + '%', top: top + '%', width: width + '%', height: height + '%' }}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polygon
                points={points}
                fill={visible ? `url(#${prefix}-${fill})` : 'var(--tint)'}
                stroke={visible ? 'var(--forest)' : 'var(--line)'}
                strokeWidth={highlight && visible ? 3 : 1}
                strokeDasharray={past ? '5 4' : undefined}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {visible && !past && (
              <span className="lab-tag">
                <strong>{p.id}</strong>
                {highlight && (p.id === highlight.ore ? 'Blocked' : 'Waste')}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Show the contact at the start of the violation year. No mining actions are available here.
export function BlockedSection({
  row,
  ore,
  cover,
}: {
  row: LabYear
  ore: PackageId
  cover: PackageId
}) {
  return (
    <figure className="lab-section lab-blocked">
      <figcaption>
        <strong>Section A–A′ · Start of Year {row.year}</strong>
        <span>Schematic · Not to scale</span>
      </figcaption>
      <StartSection row={row} highlight={{ ore, cover }} />
    </figure>
  )
}
