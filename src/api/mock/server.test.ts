import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS } from '@/features/filters/options'
import type { CuratorFilters } from '@/api/types'
import {
  answerInvitation,
  createTeam,
  getCuratorProfile,
  getTeamState,
  leaveTeam,
  queryCurators,
  queryFavorites,
  searchStudents,
  setFavorite,
} from './server'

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
    // Заявки со всеми статусами: отправлена, на рассмотрении, принята, отклонена
    expect(queryCurators(query({ onlySent: true }), 0).total).toBe(4)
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

describe('queryFavorites', () => {
  const favorites = (sort: 'forecast' | 'rating' | 'added', status: 'sent' | 'review' | null = null, search = '') =>
    queryFavorites({ sort, status, search })

  it('отдаёт только избранных и сортирует по прогнозу, рейтингу и дате', () => {
    const byForecast = favorites('forecast')
    expect(byForecast.every((card) => card.favorite)).toBe(true)
    const percents = byForecast.map((card) => card.forecast.percent)
    expect(percents).toEqual([...percents].sort((a, b) => b - a))
    const ratings = favorites('rating').map((card) => card.rating)
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))
    // Смирнову добавили два часа назад — она первая «По дате добавления»
    expect(favorites('added')[0].fullName).toBe('Смирнова Екатерина Андреевна')
  })

  it('фильтрует по статусу заявки и поиску, сердечко добавляет и убирает', () => {
    expect(favorites('forecast', 'review').map((card) => card.applicationStatus)).toEqual(['review'])
    expect(favorites('forecast', null, 'волкова')).toHaveLength(1)
    setFavorite('1', true)
    expect(favorites('added')[0].id).toBe('1')
    setFavorite('1', false)
    expect(favorites('forecast').some((card) => card.id === '1')).toBe(false)
  })
})

describe('getCuratorProfile', () => {
  it('Иванов — слово в слово из макета: 10 проектов, 47 отзывов, залитые теги впереди', () => {
    const profile = getCuratorProfile('1')!
    expect(profile.reviewsCount).toBe(47)
    expect(profile.projects).toHaveLength(10)
    expect(profile.projects[0]).toMatchObject({ title: 'Система распознавания эмоций', score: 98 })
    expect(profile.sections.skills.slice(0, 3).every((tag) => tag.matched)).toBe(true)
    expect(profile.forecast.percent).toBe(90)
  })

  it('у остальных анкет карточка собирается из данных, а несуществующего куратора нет', () => {
    const profile = getCuratorProfile('5')!
    expect(profile.projects.length).toBeGreaterThan(0)
    expect(profile.reviews).toHaveLength(3)
    expect(getCuratorProfile('999')).toBeNull()
  })
})

describe('Моя команда', () => {
  it('ищет однокурсников по фамилии и группе, не предлагая уже добавленных', () => {
    expect(searchStudents('Сид', [])).toHaveLength(4)
    expect(searchStudents('Сид', ['s-2']).map((item) => item.id)).not.toContain('s-2')
    expect(searchStudents('РИ-430940', [])[0].fullName).toBe('Константинопольский Константин Александрович')
    expect(searchStudents('   ', [])).toEqual([])
  })

  it('создаёт команду: студент становится тимлидом, без названия — ошибка', () => {
    expect(() => createTeam({ name: '  ', project: '', teamprojectUrl: '', memberIds: [] })).toThrow()
    const team = createTeam({ name: 'Куратор', project: '', teamprojectUrl: '', memberIds: ['s-1'] })
    expect(team.members.map((member) => member.id)).toEqual(['s-0', 's-1'])
    expect(team.status).toBe('pending')
    expect(() => createTeam({ name: 'Ещё одна', project: '', teamprojectUrl: '', memberIds: [] })).toThrow()
    leaveTeam()
    expect(getTeamState().team).toBeNull()
  })

  it('принятое приглашение делает студента участником «ML-старт» и гасит остальные', () => {
    expect(getTeamState().invitations).toHaveLength(1)
    answerInvitation('inv-1', true)
    const state = getTeamState()
    expect(state.team?.name).toBe('ML-старт')
    expect(state.invitations).toEqual([])
  })
})
