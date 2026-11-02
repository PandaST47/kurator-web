import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '@/features/filters/options'
import type { CuratorFilters } from '@/api/types'
import { queryCurators } from './server'

const query = (filters: Partial<CuratorFilters> = {}, search = '') => ({
  filters: { ...DEFAULT_FILTERS, ...filters },
  search,
  sort: 'desc' as const,
})

describe('queryCurators', () => {
  it('при фильтрах из макета находит 24 куратора, первыми — Иванов и Волкова', () => {
    const page = queryCurators(query(), 0)
    expect(page.total).toBe(24)
    expect(page.items).toHaveLength(6)
    expect(page.items[0]).toMatchObject({ fullName: 'Иванов Алексей Константинович', isBestMatch: true })
    expect(page.items[0].forecast.percent).toBe(90)
    expect(page.items[1]).toMatchObject({
      fullName: 'Волкова Наталья Сергеевна',
      applicationSent: true,
      favorite: true,
    })
    expect(page.items[1].forecast.percent).toBe(86)
  })

  it('отдаёт ленту страницами по 6 карточек', () => {
    const last = queryCurators(query(), 18)
    expect(last.items).toHaveLength(6)
    expect(last.nextCursor).toBeNull()
  })

  it('по возрастанию ставит наверх наименее подходящих', () => {
    const page = queryCurators({ ...query(), sort: 'asc' }, 0)
    const percents = page.items.map((card) => card.forecast.percent)
    expect(percents).toEqual([...percents].sort((a, b) => a - b))
  })

  it('фильтрует по отправленным заявкам, часам и поиску', () => {
    expect(queryCurators(query({ onlySent: true }), 0).total).toBe(1)
    expect(queryCurators(query({ hours: [1, 12] }), 0).total).toBe(28)
    expect(queryCurators(query({}, 'волкова'), 0).items.map((card) => card.fullName)).toEqual([
      'Волкова Наталья Сергеевна',
    ])
  })

  it('«Совпадают цели» оставляет только тех, у кого совпала цель студента', () => {
    const page = queryCurators(query({ matches: ['goals'], hours: [1, 12], forecast: [0, 100] }), 0)
    expect(page.total).toBeGreaterThan(0)
    for (const card of page.items) expect(card.matchedTags).toContain('ML-стажировка')
  })
})
