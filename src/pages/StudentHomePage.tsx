import { ArrowDownUp, Search, SlidersHorizontal } from 'lucide-react'
import { useCallback, useDeferredValue, useMemo, useState } from 'react'
import type { CuratorFilters, SortOrder } from '@/api/types'
import { CuratorGrid } from '@/features/curators/CuratorGrid'
import { useCuratorsFeed } from '@/features/curators/queries'
import { FiltersPanel } from '@/features/filters/FiltersPanel'
import { DEFAULT_FILTERS } from '@/features/filters/options'
import { useStudentProfile } from '@/features/student/queries'
import { cn } from '@/lib/cn'
import { formatShare, plural } from '@/lib/format'

/** Главная страница студента: лента подходящих кураторов с поиском, сортировкой и фильтрами */
export function StudentHomePage() {
  const { data: student } = useStudentProfile()
  const [filters, setFilters] = useState<CuratorFilters>(DEFAULT_FILTERS)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOrder>('desc')
  // На телефоне и узком планшете фильтры свёрнуты, чтобы первыми были кураторы, а не 1000 px настроек
  const [filtersOpen, setFiltersOpen] = useState(false)
  // Поиск фильтрует по мере набора, но не дёргает API на каждую букву, пока React занят вводом
  const deferredSearch = useDeferredValue(search)

  const query = useMemo(() => ({ filters, search: deferredSearch, sort }), [filters, deferredSearch, sort])
  const feed = useCuratorsFeed(query)
  const curators = useMemo(() => feed.data?.pages.flatMap((page) => page.items) ?? [], [feed.data])
  const total = feed.data?.pages[0]?.total

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <main className="mx-auto flex max-w-[1920px] flex-col gap-10 px-4 pt-8 pb-[62px] sm:px-8 lg:flex-row lg:gap-[clamp(2rem,4.4vw,84px)] lg:px-[clamp(2rem,5.42vw,104px)] lg:pt-[140px]">
      <aside className="lg:w-[292px] lg:shrink-0">
        <button
          type="button"
          className="flex h-11 w-full items-center justify-between rounded-full bg-header px-5 text-[16px] font-bold text-ink lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="filters-panel"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          Фильтры
          <SlidersHorizontal className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div id="filters-panel" className={filtersOpen ? 'mt-6 lg:mt-0' : 'max-lg:hidden'}>
          <FiltersPanel
            applied={filters}
            onApply={(next) => {
              setFilters(next)
              setFiltersOpen(false)
            }}
          />
        </div>
      </aside>

      <section className="min-w-0 flex-1 lg:max-w-[1112px]" aria-labelledby="greeting">
        <h1 id="greeting" className="text-[24px] leading-8 font-medium text-black">
          Привет, {student?.firstName ?? '…'}!
        </h1>
        <p className="relative top-px mt-[13px] text-[16px] leading-6 text-black">
          Заполнено {student ? formatShare(student.profileCompleteness) : '…'} — добавь цели, чтобы прогноз стал точнее
        </p>

        <label className="mt-8 flex h-12 items-center gap-5 rounded-full bg-field pr-6 pl-[26px] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
          <Search className="size-[18px] shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Поиск куратора</span>
          <input
            type="search"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-light text-ink outline-none placeholder:text-placeholder"
            placeholder="Поиск по имени или навыку"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <div className="mt-[45px] flex h-6 items-center justify-between gap-4 pr-5 pl-6 text-[16px] leading-6 font-light">
          <button
            type="button"
            className="flex items-center gap-[19px] rounded text-black"
            onClick={() => setSort((order) => (order === 'desc' ? 'asc' : 'desc'))}
            aria-label={`Сортировка по прогнозу: ${sort === 'desc' ? 'сначала подходящие' : 'сначала менее подходящие'}`}
          >
            Сортировка
            <ArrowDownUp
              className={sort === 'asc' ? 'size-5 -scale-y-100 text-ink' : 'size-5 text-ink'}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
          <p className="text-ink-soft" aria-live="polite">
            {total !== undefined && `Найдено ${total} ${plural(total, ['куратор', 'куратора', 'кураторов'])}`}
          </p>
        </div>

        <div
          className={cn('mt-[15px] transition-opacity', feed.isPlaceholderData && 'opacity-60')}
          aria-busy={feed.isFetching}
        >
          {feed.isError ? (
            <p className="rounded-card bg-card px-6 py-10 text-center text-[16px]">
              Не получилось загрузить кураторов.{' '}
              <button type="button" className="font-bold text-accent underline" onClick={() => void feed.refetch()}>
                Повторить
              </button>
            </p>
          ) : !feed.isPending && curators.length === 0 ? (
            <p className="rounded-card bg-card px-6 py-10 text-center text-[16px]">
              Никого не нашли. Расширьте прогноз или часы в неделю — или сбросьте фильтры.
            </p>
          ) : (
            <CuratorGrid
              curators={curators}
              isLoading={feed.isPending}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage}
              onLoadMore={loadMore}
            />
          )}
        </div>
      </section>
    </main>
  )
}
