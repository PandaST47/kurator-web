import { useState, type KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'

interface RangeFieldProps {
  /** Подпись для скринридера: «Прогноз совместимости, %» */
  label: string
  min: number
  max: number
  step?: number
  value: [number, number]
  onChange: (value: [number, number]) => void
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Диаметр ползунка, px — тот же, что в .range-thumb в index.css */
const THUMB = 11

/**
 * «Слайдер» из макета: дорожка с двумя ползунками и поля «от — до» под ней.
 * Ползунки — два нативных input[type=range] друг на друге: клавиатура, скринридер и касание работают из коробки.
 */
export function RangeField({ label, min, max, step = 1, value, onChange }: RangeFieldProps) {
  const [from, to] = value
  // Центр ползунка ходит от THUMB/2 до «ширина − THUMB/2», поэтому к процентам добавляется поправка
  const thumbOffset = (n: number) => {
    const percent = ((n - min) / (max - min)) * 100
    return `calc(${THUMB / 2}px + ${percent}% - ${(percent * THUMB) / 100}px)`
  }

  return (
    <div>
      <div className="relative h-[11px]">
        <div className="absolute inset-x-0 top-[2.5px] h-1.5 rounded-full bg-control" />
        <div
          className="absolute top-[2.5px] h-1.5 bg-control-strong"
          style={{ left: thumbOffset(from), right: thumbOffset(max + min - to) }}
        />
        <input
          type="range"
          className="range-thumb"
          aria-label={`${label}: от`}
          min={min}
          max={max}
          step={step}
          value={from}
          onChange={(event) => onChange([Math.min(Number(event.target.value), to), to])}
        />
        <input
          type="range"
          className="range-thumb"
          aria-label={`${label}: до`}
          min={min}
          max={max}
          step={step}
          value={to}
          onChange={(event) => onChange([from, Math.max(Number(event.target.value), from)])}
        />
      </div>

      <div className="mt-2.5 flex items-center text-[16px] leading-6 font-bold text-black">
        <span aria-hidden="true">от</span>
        <NumberInput
          className="ml-4"
          aria-label={`${label}: от`}
          value={from}
          onCommit={(next) => onChange([clamp(next, min, to), to])}
        />
        <span className="ml-[22px]" aria-hidden="true">
          до
        </span>
        <NumberInput
          className="ml-auto"
          aria-label={`${label}: до`}
          value={to}
          onCommit={(next) => onChange([from, clamp(next, from, max)])}
        />
      </div>
    </div>
  )
}

interface NumberInputProps {
  className?: string
  'aria-label': string
  value: number
  onCommit: (value: number) => void
}

/** Число вводится свободно, а в фильтр попадает при уходе из поля или по Enter — уже приведённым к границам */
function NumberInput({ value, onCommit, className, ...props }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    if (draft === null) return
    const next = Number.parseInt(draft, 10)
    if (!Number.isNaN(next)) onCommit(next)
    setDraft(null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    }
  }

  return (
    <input
      {...props}
      inputMode="numeric"
      className={cn(
        'h-8 w-[100px] rounded-lg bg-control text-center text-[16px] font-semibold text-ink caret-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
      value={draft ?? String(value)}
      onChange={(event) => setDraft(event.target.value.replace(/\D/g, ''))}
      onBlur={commit}
      onKeyDown={onKeyDown}
    />
  )
}
