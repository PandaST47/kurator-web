import { ArrowDownUp, Search, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react'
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
  const searchRef = useRef<HTMLInputElement>(null)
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
          className="flex h-11 w-full items-center justify-between rounded-full bg-card px-5 text-[16px] font-bold text-ink lg:hidden"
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

        {/* Три состояния компонента «Поиск»: пустое, в фокусе — песочная рамка, с текстом — крестик очистки */}
        <div className="mt-8 flex h-12 items-center gap-5 rounded-full border border-transparent bg-card pr-4 pl-[25px] transition-colors focus-within:border-focus">
          <Search className="size-[18px] shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            aria-label="Поиск куратора"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-light text-ink caret-ink outline-none placeholder:text-placeholder [&::-webkit-search-cancel-button]:appearance-none"
            placeholder="Поиск по имени или навыку"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && setSearch('')}
          />
          {search && (
            <button
              type="button"
              className="-my-2 grid size-8 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-tag"
              aria-label="Очистить поиск"
              onClick={() => {
                setSearch('')
                searchRef.current?.focus()
              }}
            >
              <X className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-[45px] flex h-6 items-center justify-between gap-4 pr-5 pl-5 text-[16px] leading-6 font-light">
          {/* В ноябрьском макете иконка сортировки стоит перед словом */}
          <button
            type="button"
            className="flex items-center gap-2.5 rounded text-black"
            onClick={() => setSort((order) => (order === 'desc' ? 'asc' : 'desc'))}
            aria-label={`Сортировка по прогнозу: ${sort === 'desc' ? 'сначала подходящие' : 'сначала менее подходящие'}`}
          >
            <ArrowDownUp
              className={sort === 'asc' ? 'size-5 -scale-y-100 text-ink' : 'size-5 text-ink'}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Сортировка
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
