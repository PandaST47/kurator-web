import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import {
  cancelApplication,
  fetchCuratorProfile,
  fetchCurators,
  fetchFavorites,
  sendApplication,
  updateFavorite,
} from '@/api/client'
import type { CuratorCard, CuratorProfile, CuratorsPage, CuratorsQuery, FavoritesQuery } from '@/api/types'

const curatorsKey = ['curators'] as const
const favoritesKey = ['favorites'] as const
const profileKey = (curatorId: string) => ['curator', curatorId] as const

export function useCuratorsFeed(query: CuratorsQuery) {
  return useInfiniteQuery({
    queryKey: [...curatorsKey, query],
    queryFn: ({ pageParam }) => fetchCurators(query, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    // При смене фильтров старая лента остаётся на экране, пока не придёт новая: сетка не мигает скелетонами
    placeholderData: keepPreviousData,
  })
}

export function useFavorites(query: FavoritesQuery) {
  return useQuery({
    queryKey: [...favoritesKey, query],
    queryFn: () => fetchFavorites(query),
    placeholderData: keepPreviousData,
  })
}

export function useCuratorProfile(curatorId: string) {
  return useQuery({ queryKey: profileKey(curatorId), queryFn: () => fetchCuratorProfile(curatorId), retry: false })
}

/**
 * Меняет одного куратора сразу везде, где он уже загружен: в ленте, в избранном и в полной карточке.
 * Так сердечко и статус заявки не расходятся между экранами, пока сервер не ответил.
 */
function usePatchCard() {
  const queryClient = useQueryClient()
  return (curatorId: string, patch: Partial<CuratorCard>) => {
    const patchCard = <T extends CuratorCard>(card: T): T => (card.id === curatorId ? { ...card, ...patch } : card)
    queryClient.setQueriesData<InfiniteData<CuratorsPage>>(
      { queryKey: curatorsKey },
      (data) => data && { ...data, pages: data.pages.map((page) => ({ ...page, items: page.items.map(patchCard) })) },
    )
    queryClient.setQueriesData<CuratorCard[]>({ queryKey: favoritesKey }, (data) => data?.map(patchCard))
    queryClient.setQueryData<CuratorProfile>(profileKey(curatorId), (data) => data && patchCard(data))
  }
}

/** Остальные выборки пересчитаются при следующем открытии: фильтр «отправленные», статусы в избранном */
function useMarkStale() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: curatorsKey, refetchType: 'none' })
    void queryClient.invalidateQueries({ queryKey: favoritesKey, refetchType: 'none' })
  }
}

export function useSendApplication() {
  const patchCard = usePatchCard()
  const markStale = useMarkStale()
  return useMutation({
    mutationFn: sendApplication,
    onSuccess: (_, curatorId) => {
      patchCard(curatorId, { applicationSent: true, applicationStatus: 'sent' })
      markStale()
    },
  })
}

export function useCancelApplication() {
  const patchCard = usePatchCard()
  const markStale = useMarkStale()
  return useMutation({
    mutationFn: cancelApplication,
    onSuccess: (_, curatorId) => {
      patchCard(curatorId, { applicationSent: false, applicationStatus: null })
      markStale()
    },
  })
}

export function useToggleFavorite() {
  const patchCard = usePatchCard()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ curatorId, favorite }: { curatorId: string; favorite: boolean }) =>
      updateFavorite(curatorId, favorite),
    onMutate: ({ curatorId, favorite }) => patchCard(curatorId, { favorite }),
    onError: (_, { curatorId, favorite }) => patchCard(curatorId, { favorite: !favorite }),
    // Список «Избранное» перестраивается: убранная карточка уходит, добавленная появляется
    onSettled: () => queryClient.invalidateQueries({ queryKey: favoritesKey }),
  })
}
