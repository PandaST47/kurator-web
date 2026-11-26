import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_FILTERS } from '@/features/filters/options'
import type { CuratorFilters } from '@/api/types'
import {
  answerInvitation,
  completeProject,
  createTeam,
  deleteTeam,
  getCuratorProfile,
  getTeamState,
  inviteMember,
  leaveTeam,
  rateMember,
  removeMember,
  transferLead,
  updateTeam,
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

  afterEach(() => {
    vi.useRealTimers()
  })

  const draft = (memberIds: string[] = []) => ({ name: 'Куратор', project: '', teamprojectUrl: '', memberIds })

  it('создаёт команду: студент — тимлид, остальные получают приглашение; без названия — ошибка', () => {
    expect(() => createTeam({ ...draft(), name: '  ', solo: false })).toThrow()
    const team = createTeam({ ...draft(['s-1', 's-3']), solo: false })
    expect(team.leadId).toBe('s-0')
    expect(team.members.map((member) => [member.id, member.invited])).toEqual([
      ['s-0', false],
      ['s-1', true],
      ['s-3', true],
    ])
    expect(team.curator).toBeNull()
    expect(() => createTeam({ ...draft(), solo: false })).toThrow()
    deleteTeam()
    expect(getTeamState().team).toBeNull()
  })

  it('одиночный проект: в составе только сам студент, позвать никого нельзя', () => {
    const team = createTeam({ ...draft(['s-1']), solo: true })
    expect(team.members.map((member) => member.id)).toEqual(['s-0'])
    expect(() => inviteMember('s-1')).toThrow('одиночном')
    deleteTeam()
  })

  it('приглашённый становится участником, когда «ответит»; Сидоренко пока думает', () => {
    vi.useFakeTimers()
    createTeam({ ...draft(['s-1', 's-3']), solo: false })
    vi.advanceTimersByTime(3000)
    expect(getTeamState().team?.members.filter((member) => member.invited)).toHaveLength(2)
    vi.advanceTimersByTime(1500)
    const invited = getTeamState().team?.members.filter((member) => member.invited)
    expect(invited?.map((member) => member.id)).toEqual(['s-3'])
    deleteTeam()
  })

  it('редактирование: убранные из списка исключаются, новые — приглашаются, не больше пяти', () => {
    createTeam({ ...draft(['s-1', 's-3']), solo: false })
    const team = updateTeam({
      name: ' ML-старт ',
      project: 'Распознавание эмоций',
      teamprojectUrl: '',
      memberIds: ['s-3', 's-6'],
    })
    expect(team.name).toBe('ML-старт')
    expect(team.members.map((member) => member.id)).toEqual(['s-0', 's-3', 's-6'])
    inviteMember('s-2')
    inviteMember('s-4')
    expect(() => inviteMember('s-5')).toThrow('не больше 5')
    removeMember('s-4')
    expect(getTeamState().team?.members).toHaveLength(4)
    expect(() => removeMember('s-0')).toThrow()
    deleteTeam()
  })

  it('роль тимлида передаётся только участнику, после этого управлять составом нельзя', () => {
    vi.useFakeTimers()
    createTeam({ ...draft(['s-1', 's-3']), solo: false })
    expect(() => transferLead('s-1')).toThrow('только участнику')
    vi.advanceTimersByTime(5000)
    transferLead('s-1')
    expect(getTeamState().team?.leadId).toBe('s-1')
    expect(() => removeMember('s-3')).toThrow('тимлид')
    leaveTeam()
    expect(getTeamState().team).toBeNull()
  })

  it('после завершения проекта не ответившие выбывают, участников можно оценить от 1 до 5', () => {
    vi.useFakeTimers()
    createTeam({ ...draft(['s-1', 's-3']), solo: false })
    expect(() => rateMember('s-1', 5)).toThrow('после завершения')
    vi.advanceTimersByTime(5000)
    completeProject()
    const team = getTeamState().team
    expect(team?.status).toBe('completed')
    expect(team?.members.map((member) => member.id)).toEqual(['s-0', 's-1'])
    expect(() => rateMember('s-1', 6)).toThrow()
    rateMember('s-1', 5)
    expect(getTeamState().team?.members[1].myScore).toBe(5)
    expect(() => inviteMember('s-2')).toThrow('завершён')
    leaveTeam()
  })

  it('принятое приглашение — команда «ML-старт» как в макете: тимлид Петров, Сидоренко ещё не ответила', () => {
    expect(getTeamState().invitations).toHaveLength(1)
    answerInvitation('inv-1', true)
    const state = getTeamState()
    expect(state.team?.name).toBe('ML-старт')
    expect(state.team?.leadId).toBe('s-6')
    expect(state.team?.members.map((member) => [member.id, member.invited])).toEqual([
      ['s-6', false],
      ['s-1', false],
      ['s-0', false],
      ['s-3', true],
    ])
    expect(state.invitations).toEqual([])
    // Участник не тимлид: менять состав не может, но выйти — может
    expect(() => inviteMember('s-2')).toThrow('тимлид')
    leaveTeam()
  })
})
