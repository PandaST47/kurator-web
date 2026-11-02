import { Check } from 'lucide-react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: ReactNode
}

/**
 * «Пункт бокового меню» из макета: квадрат 20 px и подпись. Наведение подсвечивает строку
 * бежевой подложкой, отмеченный пункт заливается акцентным зелёным.
 */
export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn(
        'group flex h-[34px] w-fit cursor-pointer items-center gap-[9px] rounded-lg px-2 text-[16px] leading-6 font-bold text-ink transition-colors select-none hover:bg-header has-focus-visible:bg-header',
        className,
      )}
    >
      <input type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="grid size-5 shrink-0 place-items-center rounded-[4px] border-[1.5px] border-ink transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
      >
        <Check
          className="size-3.5 text-white opacity-0 transition-opacity group-has-checked:opacity-100"
          strokeWidth={3}
        />
      </span>
      {label}
    </label>
  )
}

interface CheckboxGroupProps<T extends string | number> {
  options: ReadonlyArray<{ value: T; label: string }>
  value: T[]
  onChange: (value: T[]) => void
  className?: string
}

/** Список пунктов фильтра; значение — массив выбранных вариантов в порядке списка */
export function CheckboxGroup<T extends string | number>({
  options,
  value,
  onChange,
  className,
}: CheckboxGroupProps<T>) {
  const toggle = (option: T, checked: boolean) =>
    onChange(options.map((o) => o.value).filter((v) => (v === option ? checked : value.includes(v))))

  return (
    <div className={cn('flex flex-col pl-3', className)}>
      {options.map((option) => (
        <Checkbox
          key={option.value}
          label={option.label}
          checked={value.includes(option.value)}
          onChange={(event) => toggle(option.value, event.target.checked)}
        />
      ))}
    </div>
  )
}
