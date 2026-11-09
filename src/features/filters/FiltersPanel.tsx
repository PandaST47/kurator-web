import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { CuratorFilters } from '@/api/types'
import { Checkbox, CheckboxGroup } from '@/components/ui/Checkbox'
import { FilterSection } from '@/components/ui/FilterSection'
import { RangeField } from '@/components/ui/RangeField'
import { cn } from '@/lib/cn'
import {
  AGE_OPTIONS,
  DEFAULT_FILTERS,
  DURATION_OPTIONS,
  EXPERIENCE_OPTIONS,
  FORECAST_RANGE,
  HOURS_RANGE,
  MATCH_OPTIONS,
  RATING_OPTIONS,
} from './options'

interface FiltersPanelProps {
  /** Фильтры, по которым сейчас построена лента */
  applied: CuratorFilters
  onApply: (filters: CuratorFilters) => void
}

/**
 * Боковое меню фильтров. Изменения копятся в форме и уходят в ленту по кнопке «Применить»,
 * поэтому лента не перестраивается на каждый щелчок. Пока применять нечего, кнопка бледно-зелёная —
 * это четвёртое состояние компонента «Кнопки меню фильтров»; наведение и нажатие затемняют зелёный.
 */
export function FiltersPanel({ applied, onApply }: FiltersPanelProps) {
  const { control, handleSubmit, reset, formState } = useForm<CuratorFilters>({ defaultValues: applied })

  // После применения форма считает новые значения исходными — кнопка снова становится неактивной
  useEffect(() => reset(applied), [applied, reset])

  const resetAll = () => {
    reset(DEFAULT_FILTERS)
    onApply(DEFAULT_FILTERS)
  }

  return (
    <form onSubmit={handleSubmit(onApply)} aria-labelledby="filters-title">
      <h2 id="filters-title" className="relative top-px text-[24px] leading-8 font-medium text-ink max-lg:sr-only">
        Фильтры
      </h2>

      <Controller
        control={control}
        name="onlySent"
        render={({ field }) => (
          <Checkbox
            className="mt-6 -ml-2 max-lg:mt-0"
            label="Показать отправленные заявки"
            checked={field.value}
            onChange={(event) => field.onChange(event.target.checked)}
          />
        )}
      />

      <div className="mt-[21px]">
        <FilterSection title="Прогноз совместимости" contentClassName="pt-2.5 pb-[7px]">
          <Controller
            control={control}
            name="forecast"
            render={({ field }) => (
              <RangeField
                label="Прогноз совместимости, %"
                {...FORECAST_RANGE}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </FilterSection>

        <FilterSection title="Продолжительность менторства">
          <Controller
            control={control}
            name="durations"
            render={({ field }) => (
              <CheckboxGroup options={DURATION_OPTIONS} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>

        <FilterSection title="Цели, интересы, навыки" defaultOpen={false}>
          <Controller
            control={control}
            name="matches"
            render={({ field }) => (
              <CheckboxGroup options={MATCH_OPTIONS} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>

        <FilterSection title="Возраст" defaultOpen={false}>
          <Controller
            control={control}
            name="ages"
            render={({ field }) => (
              <CheckboxGroup options={AGE_OPTIONS} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>

        <FilterSection title="Рейтинг">
          <Controller
            control={control}
            name="ratings"
            render={({ field }) => (
              <CheckboxGroup options={RATING_OPTIONS} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>

        <FilterSection title="Кол-во часов в неделю" contentClassName="pt-2.5 pb-[7px]">
          <Controller
            control={control}
            name="hours"
            render={({ field }) => (
              <RangeField label="Часов в неделю" {...HOURS_RANGE} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>

        <FilterSection title="Опыт">
          <Controller
            control={control}
            name="experience"
            render={({ field }) => (
              <CheckboxGroup options={EXPERIENCE_OPTIONS} value={field.value} onChange={field.onChange} />
            )}
          />
        </FilterSection>
      </div>

      <div className="mt-[61px] flex gap-3">
        <button
          type="submit"
          disabled={!formState.isDirty}
          className={cn(
            'h-[38px] w-[140px] rounded-full text-[16px] font-bold transition-colors',
            formState.isDirty
              ? 'bg-accent text-white hover:bg-accent-hover active:bg-accent-active'
              : 'cursor-default bg-accent-disabled text-card',
          )}
        >
          Применить
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="h-[38px] w-[140px] rounded-full border border-accent bg-page text-[16px] font-bold text-accent transition-colors hover:bg-mint active:bg-header"
        >
          Сбросить
        </button>
      </div>
    </form>
  )
}
