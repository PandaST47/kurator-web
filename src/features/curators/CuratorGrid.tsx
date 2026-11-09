import { useEffect, useRef } from 'react'
import { CURATORS_PAGE_SIZE, type CuratorCard as CuratorCardData } from '@/api/types'
import { CuratorCard } from './CuratorCard'

interface CuratorGridProps {
  curators: CuratorCardData[]
  isLoading: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  onLoadMore: () => void
}

/**
 * Сетка 3 × 350 px с зазором 30 px. Пустые бежевые прямоугольники из макета — это слоты, ещё не заполненные данными:
 * в коде они стали скелетонами загрузки первой и следующих страниц.
 */
export function CuratorGrid({ curators, isLoading, isFetchingNextPage, hasNextPage, onLoadMore }: CuratorGridProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasNextPage) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onLoadMore(), {
      rootMargin: '0px 0px 400px 0px',
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, onLoadMore])

  const skeletons = isLoading ? CURATORS_PAGE_SIZE : isFetchingNextPage ? 3 : 0

  return (
    <>
      <ul className="grid grid-cols-1 gap-x-[30px] gap-y-[38px] sm:grid-cols-2 xl:grid-cols-3" aria-busy={isLoading}>
        {curators.map((curator) => (
          <li key={curator.id}>
            <CuratorCard curator={curator} />
          </li>
        ))}
        {Array.from({ length: skeletons }, (_, index) => (
          <li key={`skeleton-${index}`} aria-hidden="true">
            <div className="h-[458px] rounded-card bg-skeleton motion-safe:animate-pulse" />
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} aria-hidden="true" />
    </>
  )
}
