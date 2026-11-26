// Circular progress: value 0–100
export default function ProgressRing({ value = 0, size = 96, stroke = 9, label }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = v === 100 ? 'var(--success)' : v >= 50 ? 'var(--accent)' : v >= 25 ? 'var(--warning)' : 'var(--danger)'

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (v / 100) * c}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-semibold tabular-nums" style={{ fontSize: size * 0.22 }}>
            {v}%
          </div>
          {label && <div className="text-[11px] text-muted">{label}</div>}
        </div>
      </div>
    </div>
  )
}