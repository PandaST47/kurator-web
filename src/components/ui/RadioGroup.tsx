import { useId } from 'react'
import { cn } from '@/lib/cn'

interface RadioGroupProps<T extends string> {
  label: string
  options: ReadonlyArray<{ value: T; label: string }>
  value: T | null
  onChange: (value: T | null) => void
  /** Повторный щелчок по выбранному пункту снимает выбор — так в макете «Статус заявки» может быть пустым */
  allowDeselect?: boolean
  className?: string
}

/**
 * «Пункт бокового меню» в варианте с кружком (боковое меню «Сортировка» на экране «Избранное»).
 * Нативные radio: стрелки переключают пункты, Tab попадает в группу один раз.
 */
export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  allowDeselect = false,
  className,
}: RadioGroupProps<T>) {
  const name = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex flex-col pl-3', className)}>
      {options.map((option) => (
        <label
          key={option.value}
          className="group flex h-[34px] w-fit cursor-pointer items-center gap-[9px] rounded-lg px-2 text-[16px] leading-6 font-bold text-ink transition-colors select-none hover:bg-card has-focus-visible:bg-card"
        >
          <input
            type="radio"
            name={name}
            className="peer sr-only"
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            onClick={() => allowDeselect && value === option.value && onChange(null)}
          />
          <span
            aria-hidden="true"
            className="grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] border-ink transition-colors peer-checked:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
          >
            <span className="size-2.5 scale-0 rounded-full bg-accent transition-transform group-has-checked:scale-100" />
          </span>
          {option.label}
        </label>
      ))}
    </div>
  )
}
