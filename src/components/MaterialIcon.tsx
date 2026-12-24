import type { AnnualPlan } from '../domain/project'

type Metric = Exclude<keyof AnnualPlan, 'year'>

export function MaterialIcon({ metric }: { metric: Metric }) {
  return (
    <svg
      viewBox="0 0 68 58"
      width="68"
      height="58"
      className="material-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {metric === 'ore_t' && (
        <>
          <path fill="#ffba79" d="M4 38 12 22 30 10 47 14 58 25 60 41 40 51 19 49Z" />
          <path fill="#ff963f" d="M16 36 31 24 45 32 40 51 19 49Z" />
          <path fill="#ffdcab" d="M12 22 30 10 47 14 31 24Z" />
          <path d="m4 38 12-2-4-14m19 2 5-7 11-3-2 18 13-7M20 37l10-8m-9 13 7-6m-5 10 4-3m8-19 6 3" />
          <path fill="var(--paper)" d="m42 42 7-8 10 2 6 12-12 5-13-2Z" />
          <path d="m42 42 11 1 6-7m-6 7v10m-8-6 5 1M4 48h4m6 4h1M55 15l3-5m2 9 4-2" />
        </>
      )}
      {metric === 'waste_t' && (
        <>
          <path fill="#97afa6" d="M8 23 15 14 23 16 28 10 35 14 39 11 48 22Z" />
          <path d="m15 14 3 7m10-11 5 10m6-9 2 8M5 36h6v6H4m10-9h31v11H14zm30 11V23h11l7 12v9Z" />
          <path fill="#c0d1c7" d="M3 20h41l4-4h12v4H49L39 35H15Z" />
          <path d="m14 24 6 8m2-8 5 8m3-8 4 8m5-8-1 4M48 26h5l5 9H48Z" />
          <path d="M56 38h6v5h3v3h-6M5 52h56" />
          {[17, 32, 52].map((x) => (
            <g key={x}>
              <circle cx={x} cy="45" r="7" fill="var(--paper)" />
              <circle cx={x} cy="45" r="3" fill="#97afa6" />
            </g>
          ))}
        </>
      )}
      {metric === 'cu_grade_pct' && (
        <>
          <path fill="#ffd7ab" d="m8 17 26-13 26 13v27L34 56 8 44Z" />
          <path d="M8 17 34 30 60 17M34 30v26" />
          <path fill="#ffae64" d="M34 30 60 17v27L34 56Z" />
          <path d="M39 32v16m5-18v16m5-19v16m5-19v17" />
          <path d="m24 9 26 13M16 13l26 13" opacity=".6" />
          <text
            transform="matrix(1 .48 0 1 11 38)"
            fill="currentColor"
            stroke="none"
            fontSize="15"
            fontWeight="800"
          >
            Cu
          </text>
        </>
      )}
    </svg>
  )
}
