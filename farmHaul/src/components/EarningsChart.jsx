import { formatGhs } from '../lib/format'

// Small line chart of monthly earnings. months: [{ key, label, total }]
// width/height set the drawing's proportions; it then stretches to fill its box.
export default function EarningsChart({ months, width = 320, height = 120, showLabels = true }) {
  const W = width
  const H = height
  const pad = { top: 12, right: 10, bottom: showLabels ? 22 : 8, left: 10 }
  const max = Math.max(...months.map((m) => m.total), 1)
  const step = (W - pad.left - pad.right) / Math.max(months.length - 1, 1)
  const y = (v) => pad.top + (1 - v / max) * (H - pad.top - pad.bottom)
  const points = months.map((m, i) => [pad.left + i * step, y(m.total)])
  const line = points.map(([px, py]) => `${px},${py}`).join(' ')
  const base = H - pad.bottom
  const area = `M${points[0][0]},${base} L${line.replaceAll(' ', ' L')} L${points.at(-1)[0]},${base} Z`

  return (
    <svg
      className="earnings-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Earnings by month: ${months.map((m) => `${m.label} ${formatGhs(m.total)}`).join(', ')}`}
    >
      <line x1={pad.left} x2={W - pad.right} y1={base} y2={base} className="chart-axis" />
      <path d={area} className="chart-area" />
      <polyline points={line} className="chart-line" />
      {points.map(([px, py], i) => (
        <g key={months[i].key}>
          <circle cx={px} cy={py} r={i === points.length - 1 ? 5 : 4} className="chart-dot" />
          <title>{`${months[i].label}: ${formatGhs(months[i].total)}`}</title>
          {showLabels && (
            <text x={px} y={H - 5} textAnchor="middle" className="chart-label">{months[i].label}</text>
          )}
        </g>
      ))}
    </svg>
  )
}
