import { Info } from 'lucide-react'
import { useId, useState } from 'react'
import type { Forecast } from '@/api/types'
import { cn } from '@/lib/cn'
import { FORECAST_LABELS, forecastTone, type ForecastTone } from '@/lib/forecast'
import { formatShare } from '@/lib/format'

const TONE: Record<ForecastTone, { label: string; className: string }> = {
  high: { label: 'Высокая', className: 'bg-forecast-high' },
  mid: { label: 'Средняя', className: 'bg-forecast-mid' },
  low: { label: 'Низкая', className: 'bg-forecast-low' },
}

/** «Высокая совместимость 90 %» в полной карточке; значок «i» раскрывает расчёт по формуле из ТЗ */
export function CompatibilityBadge({ forecast }: { forecast: Forecast }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const tone = TONE[forecastTone(forecast.percent)]

  return (
    <div className="relative">
      <p
        className={cn(
          'flex h-8 items-center gap-2 rounded-full pr-2 pl-[17px] text-[17px] leading-6 font-light text-white',
          tone.className,
        )}
      >
        {tone.label} совместимость {forecast.percent}%
        <button
          type="button"
          className="grid size-7 place-items-center rounded-full transition-colors hover:bg-white/15"
          aria-expanded={open}
          aria-controls={detailsId}
          aria-label={open ? 'Скрыть расчёт прогноза' : 'Как считается прогноз'}
          onClick={() => setOpen((value) => !value)}
        >
          <Info className="size-[17px]" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </p>
      <dl
        id={detailsId}
        hidden={!open}
        className="absolute top-full left-0 z-10 mt-2 rounded-lg bg-tooltip px-3 py-2 text-[13px] leading-5 font-light whitespace-nowrap text-white/90 backdrop-blur-[2px]"
      >
        {FORECAST_LABELS.map(([key, label]) => (
          <div key={key}>
            <dt className="inline">{label} </dt>
            <dd className="inline">{formatShare(forecast.parts[key])}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
