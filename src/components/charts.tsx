export interface Series { data: number[]; color: string; area?: boolean }

export function LineChart({ series, labels, height = 220 }: { series: Series[]; labels: string[]; height?: number }) {
  const W = 720, H = height, padL = 38, padR = 14, padT = 14, padB = 28
  const all = series.flatMap(s => s.data)
  const max = Math.max(...all, 1) * 1.1
  const x = (i: number) => padL + i * (W - padL - padR) / Math.max(labels.length - 1, 1)
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB)

  const grid = Array.from({ length: 5 }, (_, i) => {
    const gy = padT + i * (H - padT - padB) / 4
    const val = Math.round(max - i * max / 4)
    return (
      <g key={i}>
        <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="rgba(198,255,0,.08)" strokeWidth="1" />
        <text x={padL - 8} y={gy + 3} fill="var(--muted-2)" fontSize="9" textAnchor="end">{val}</text>
      </g>
    )
  })

  const paths = series.map((s, si) => {
    const pts = s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ')
    return (
      <g key={si}>
        {s.area && <polygon points={`${padL},${H - padB} ${pts} ${W - padR},${H - padB}`} fill={s.color} opacity="0.10" />}
        <polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {s.data.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.color} stroke="var(--bg)" strokeWidth="1.5" />)}
      </g>
    )
  })

  const xl = labels.map((l, i) =>
    (i % 2 === 0 || i === labels.length - 1) ? (
      <text key={i} x={x(i)} y={H - 7} fill="var(--muted-2)" fontSize="9" textAnchor="middle">{l}</text>
    ) : null,
  )

  return (
    <svg className="h-auto w-full" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Revenue chart">
      {grid}
      {paths}
      {xl}
    </svg>
  )
}

export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 px-5 pb-4 pt-1">
      {items.map(item => (
        <span key={item.label} className="flex items-center gap-2 text-[11px] text-muted">
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  )
}
