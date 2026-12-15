import { useId, useState } from 'react'
import { cn } from '@umbrae-lab/ui/lib/utils'

interface ChartProps {
  label: string
  data: readonly { label: string; value: number; color?: string }[]
  formatValue?: (value: number) => string
  className?: string
}

function formatNumber(n: number) {
  return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

function NoData({ label }: { label: string }) {
  return <p className="py-10 text-center text-sm text-muted-foreground">{label}暂无数据</p>
}

/** 适用于按时间顺序排列的单组非负指标。 */
export function LineChart({ label, data, formatValue = formatNumber, className }: ChartProps) {
  const gradient = useId()
  const [active, setActive] = useState<number>()
  if (!data.length) return <NoData label={label} />
  const max = data.reduce((highest, item) => Math.max(highest, item.value), 1)
  const magnitude = 10 ** Math.floor(Math.log10(max))
  const upper = (Math.ceil((max / magnitude) * 2) * magnitude) / 2
  const points = data.map(({ value }, i) => ({
    x: data.length === 1 ? 50 : (100 * i) / (data.length - 1),
    y: 100 - (100 * value) / upper,
  }))
  const line = points.map(({ x, y }) => x + ',' + y).join(' ')
  const index = active !== undefined && active < data.length ? active : data.length - 1
  return (
    <figure aria-label={label} className={cn('w-full min-w-0 text-xs tabular-nums', className)}>
      <figcaption className="mb-5 flex flex-wrap justify-between gap-2 text-muted-foreground">
        {label}
        <span className="font-medium text-foreground">
          {data[index].label} · {formatValue(data[index].value)}
        </span>
      </figcaption>
      <div className="flex gap-3 pr-3">
        <div aria-hidden="true" className="-my-2 flex flex-col justify-between text-right text-muted-foreground">
          {[1, 0.75, 0.5, 0.25, 0].map((t) => (
            <span key={t}>{formatValue(upper * t)}</span>
          ))}
        </div>
        <div className="relative h-40 flex-1" onMouseLeave={() => setActive(undefined)}>
          <svg
            className="absolute inset-0 size-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--primary)" stopOpacity=".22" />
                <stop offset="1" stopColor="var(--primary)" stopOpacity=".01" />
              </linearGradient>
            </defs>
            {[0, 25, 50, 75, 100].map((y) => (
              <line
                x1="0"
                x2="100"
                y1={y}
                y2={y}
                key={y}
                stroke="var(--border)"
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {points.length > 1 && <polygon points={'0,100 ' + line + ' 100,100'} fill={'url(#' + gradient + ')'} />}
            <polyline
              points={line}
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {points.map(({ x, y }, i) => (
            <button
              key={i}
              type="button"
              className="absolute inset-y-0 -translate-x-1/2"
              style={{ left: x + '%', width: 'min(2rem,' + 100 / data.length + '%)' }}
              aria-label={data[i].label + ' ' + formatValue(data[i].value)}
              onFocus={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span
                style={{ top: y + '%' }}
                className={cn(
                  'absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-card',
                  i === index && 'size-2.5 bg-primary ring-4 ring-primary/15',
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-between gap-2 pl-9 text-muted-foreground" aria-hidden="true">
        {data.map((item, i) =>
          i === 0 || i === data.length - 1 || i === (data.length - 1) / 2 ? <span key={i}>{item.label}</span> : null,
        )}
      </div>
    </figure>
  )
}

const palette = ['var(--primary)', 'var(--brand-200)', 'var(--success)', 'var(--warning)', 'var(--destructive)']

export function DonutChart({ label, data, formatValue = formatNumber, className }: ChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  if (!total) return <NoData label={label} />
  const segments = data.map((item, i) => ({
    ...item,
    color: item.color ?? palette[i % palette.length],
    ratio: item.value / total,
  }))
  const angles = [0]
  for (const item of segments) angles.push(angles[angles.length - 1] + item.ratio * 100)
  const stops = segments.map((segment, i) => segment.color + ' ' + angles[i] + '% ' + angles[i + 1] + '%')
  return (
    <figure
      aria-label={label}
      className={cn('grid w-full min-w-0 justify-items-center gap-5 text-sm tabular-nums', className)}
    >
      <div
        className="grid size-40 place-items-center rounded-full"
        style={{ background: 'conic-gradient(' + stops.join(',') + ')' }}
      >
        <div className="grid size-30 content-center justify-items-center rounded-full bg-card">
          <span className="text-xl font-semibold">{formatValue(total)}</span>
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
      </div>
      <ul className="grid w-full gap-2">
        {segments.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ background: item.color }} />
            <span className="mr-auto">{item.label}</span>
            <span>{formatValue(item.value)}</span>
            <span className="min-w-14 text-right text-muted-foreground">{(item.ratio * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
