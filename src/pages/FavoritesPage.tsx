import { Mentor } from './Requests'
import { useWorkspace } from '@/api/mock/workspace'
import { SlidersHorizontal } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router'
import type { ApplicationStatus, FavoritesSort } from '@/api/types'
import { FilterSection } from '@/components/ui/FilterSection'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { SearchField } from '@/components/ui/SearchField'
import { CuratorGrid } from '@/features/curators/CuratorGrid'
import { useFavorites } from '@/features/curators/queries'
import { cn } from '@/lib/cn'

const SORT_OPTIONS: { value: FavoritesSort; label: string }[] = [
  { value: 'forecast', label: 'Выше прогноз' },
  { value: 'rating', label: 'С высоким рейтингом' },
  { value: 'added', label: 'По дате добавления' },
]

/** В боковом меню макета три статуса; «Отклонена» есть в компоненте «Теги», но фильтром её не ищут */
const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'sent', label: 'Отправлена' },
  { value: 'review', label: 'На рассмотрении' },
  { value: 'accepted', label: 'Принята' },
]

const noop = () => {}

/** Экран «Избранное» (фрейм 1920 × 1445): сохранённые кураторы с сортировкой, фильтром по статусу и поиском */
export function FavoritesPage() {
  const s = useWorkspace()
  return s.role === 'mentor' ? <Mentor saved /> : <Favorites />
}
function Favorites() {
  const [sort, setSort] = useState<FavoritesSort>('forecast')
  const [status, setStatus] = useState<ApplicationStatus | null>(null)
  const [search, setSearch] = useState('')
  const [panelOpen, setPanelOpen] = useState(false)
  const deferredSearch = useDeferredValue(search)
  const favorites = useFavorites({ sort, status, search: deferredSearch })
  const items = favorites.data ?? []
  const filtered = Boolean(status || deferredSearch.trim())

  return (
    <main className="mx-auto flex max-w-[1920px] flex-col gap-10 px-4 pt-8 pb-[62px] sm:px-8 lg:flex-row lg:gap-[clamp(2rem,4.4vw,84px)] lg:px-[clamp(2rem,5.42vw,104px)] lg:pt-[141px]">
      <aside className="lg:w-[292px] lg:shrink-0">
        <button
          type="button"
          className="flex h-11 w-full items-center justify-between rounded-full bg-card px-5 text-[16px] font-bold text-ink lg:hidden"
          aria-expanded={panelOpen}
          aria-controls="favorites-sort"
          onClick={() => setPanelOpen((open) => !open)}
        >
          Сортировка
          <SlidersHorizontal className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div id="favorites-sort" className={panelOpen ? 'mt-6 lg:mt-0' : 'max-lg:hidden'}>
          <h2 className="mb-[18px] text-[24px] leading-8 font-medium text-black max-lg:sr-only">Сортировка</h2>
          <FilterSection title="Показать сначала">
            <RadioGroup
              label="Показать сначала"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(next) => next && setSort(next)}
            />
          </FilterSection>
          <FilterSection title="Статус заявки">
            <RadioGroup
              label="Статус заявки"
              options={STATUS_OPTIONS}
              value={status}
              onChange={setStatus}
              allowDeselect
            />
          </FilterSection>
        </div>
      </aside>

      <section className="min-w-0 flex-1 lg:max-w-[1112px]" aria-labelledby="favorites-title">
        <h1 id="favorites-title" className="text-[24px] leading-8 font-medium text-black">
          Избранное
        </h1>
        <div className="mt-[66px]">
          <SearchField value={search} onChange={setSearch} label="Поиск в избранном" />
        </div>

        <div
          className={cn('mt-[44px] transition-opacity', favorites.isPlaceholderData && 'opacity-60')}
          aria-busy={favorites.isFetching}
        >
          {favorites.isError ? (
            <p className="rounded-card bg-card px-6 py-10 text-center text-[16px]">
              Не получилось загрузить избранное.{' '}
              <button
                type="button"
                className="font-bold text-accent underline"
                onClick={() => void favorites.refetch()}
              >
                Повторить
              </button>
            </p>
          ) : !favorites.isPending && items.length === 0 ? (
            <div className="rounded-card bg-card px-6 py-12 text-center">
              <p className="text-[20px] font-semibold">{filtered ? 'Ничего не нашли' : 'В избранном пока пусто'}</p>
              <p className="mt-2 text-[16px] text-ink-soft">
                {filtered
                  ? 'Снимите фильтр по статусу или измените запрос.'
                  : 'Нажмите на сердечко у карточки куратора — он появится здесь.'}
              </p>
              {!filtered && (
                <Link to="/" className="mt-6 inline-block rounded-full bg-accent px-6 leading-10 font-bold text-white">
                  К подбору куратора
                </Link>
              )}
            </div>
          ) : (
            <CuratorGrid
              curators={items}
              isLoading={favorites.isPending}
              isFetchingNextPage={false}
              hasNextPage={false}
              onLoadMore={noop}
            />
          )}
        </div>
      </section>
    </main>
  )
}
