import { ChevronUp } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface FilterSectionProps {
  title: string
  defaultOpen?: boolean
  /** Отступы содержимого: у списков пунктов и у слайдера они разные */
  contentClassName?: string
  children: ReactNode
}

/** Раздел бокового меню фильтров: заголовок-кнопка 40 px и раскрывающееся содержимое */
export function FilterSection({ title, defaultOpen = true, contentClassName, children }: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <section>
      <button
        type="button"
        className="flex h-10 w-full items-center justify-between text-left text-[16px] leading-6 font-bold text-ink"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
      >
        {/* Подпись на 1 px ниже геометрического центра — как в макете */}
        <span className="relative top-px">{title}</span>
        <ChevronUp
          className={cn('size-[22px] transition-transform duration-200', !open && 'rotate-180')}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>
      <div id={contentId} hidden={!open} className={cn('pt-[7px] pb-[5px]', contentClassName)}>
        {children}
      </div>
    </section>
  )
}
