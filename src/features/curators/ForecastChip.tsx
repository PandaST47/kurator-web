import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import type { Forecast } from '@/api/types'
import { cn } from '@/lib/cn'
import { FORECAST_LABELS, forecastTone, type ForecastTone } from '@/lib/forecast'
import { formatShare } from '@/lib/format'

interface ForecastChipProps {
  forecast: Forecast
  /** Раскрыть разбор сразу: так в макете показана карточка «Лучшее совпадение» */
  defaultOpen?: boolean
}

const TONE_CLASS: Record<ForecastTone, string> = {
  high: 'bg-forecast-high',
  mid: 'bg-forecast-mid',
  low: 'bg-forecast-low',
}

/** Процент прогноза на фото и разбор его слагаемых по нажатию. Цвет чипа говорит, насколько прогноз хорош */
export function ForecastChip({ forecast, defaultOpen = false }: ForecastChipProps) {
  const [open, setOpen] = useState(defaultOpen)
  const detailsId = useId()

  return (
    <>
      <div
        id={detailsId}
        hidden={!open}
        className="absolute right-5 bottom-[45px] rounded-lg bg-tooltip px-3 pt-[5px] pb-1 text-[12px] leading-[14.75px] font-light whitespace-nowrap text-white/90 backdrop-blur-[2px]"
      >
        <dl>
          {FORECAST_LABELS.map(([key, label]) => (
            <div key={key}>
              <dt className="inline">{label} </dt>
              <dd className="inline">{formatShare(forecast.parts[key])}</dd>
            </div>
          ))}
        </dl>
      </div>

      <button
        type="button"
        className={cn(
          'absolute right-5 bottom-3.5 flex h-6 items-center gap-1.5 rounded-full px-[9px] text-[17px] leading-6 font-light text-white',
          TONE_CLASS[forecastTone(forecast.percent)],
        )}
        aria-expanded={open}
        aria-controls={detailsId}
        aria-label={`Прогноз совместимости ${forecast.percent}%. ${open ? 'Скрыть' : 'Показать'} расчёт`}
        onClick={() => setOpen((value) => !value)}
      >
        {forecast.percent}%
        <ChevronDown className="-mx-1 size-[22px] text-white/80" strokeWidth={1.25} aria-hidden="true" />
      </button>
    </>
  )
}
