import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import { cancelApplication, fetchCurators, sendApplication, updateFavorite } from '@/api/client'
import type { CuratorCard, CuratorsPage, CuratorsQuery } from '@/api/types'

const curatorsKey = ['curators'] as const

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

/** Меняет одну карточку во всех загруженных лентах, не дожидаясь ответа сервера */
function usePatchCard() {
  const queryClient = useQueryClient()
  return (curatorId: string, patch: Partial<CuratorCard>) =>
    queryClient.setQueriesData<InfiniteData<CuratorsPage>>(
      { queryKey: curatorsKey },
      (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: page.items.map((card) => (card.id === curatorId ? { ...card, ...patch } : card)),
          })),
        },
    )
}

export function useSendApplication() {
  const queryClient = useQueryClient()
  const patchCard = usePatchCard()
  return useMutation({
    mutationFn: sendApplication,
    onSuccess: (_, curatorId) => {
      patchCard(curatorId, { applicationSent: true })
      // Фильтр «Показать отправленные заявки» должен увидеть новую заявку
      void queryClient.invalidateQueries({ queryKey: curatorsKey, refetchType: 'none' })
    },
  })
}

export function useCancelApplication() {
  const queryClient = useQueryClient()
  const patchCard = usePatchCard()
  return useMutation({
    mutationFn: cancelApplication,
    onSuccess: (_, curatorId) => {
      patchCard(curatorId, { applicationSent: false })
      void queryClient.invalidateQueries({ queryKey: curatorsKey, refetchType: 'none' })
    },
  })
}

export function useToggleFavorite() {
  const patchCard = usePatchCard()
  return useMutation({
    mutationFn: ({ curatorId, favorite }: { curatorId: string; favorite: boolean }) =>
      updateFavorite(curatorId, favorite),
    onMutate: ({ curatorId, favorite }) => patchCard(curatorId, { favorite }),
    onError: (_, { curatorId, favorite }) => patchCard(curatorId, { favorite: !favorite }),
  })
}
