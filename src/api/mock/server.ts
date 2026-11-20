import { calculateForecast } from '@/lib/forecast'
import {
  CURATORS_PAGE_SIZE,
  type AgeRange,
  type CuratorCard,
  type CuratorProfile,
  type FavoritesQuery,
  type NewTeam,
  type ProfileTag,
  type Team,
  type TeamState,
  type CuratorFilters,
  type CuratorsQuery,
  type ExperienceRange,
  type MatchSection,
} from '@/api/types'
import {
  curators,
  initialApplications,
  initialFavorites,
  initialInvitations,
  invitationTeams,
  portraits,
  PROJECT_POOL,
  profileExtras,
  REVIEW_POOL,
  student,
  students,
  type CuratorRecord,
} from './data'

/*
  Макетный сервер: фильтрует, сортирует и режет ленту на страницы так, как это будет делать бэкенд.
  Прогноз совместимости тоже считается здесь — клиент только показывает готовое число.
*/

const applications = new Map(initialApplications)
/** Избранное: id куратора → когда добавлен (для сортировки «По дате добавления») */
const favorites = new Map(initialFavorites)
let invitations = [...initialInvitations]
let team: Team | null = null

const studentTags = Object.values(student.tags).flat()
const sectionOf = new Map<string, MatchSection>(
  (Object.entries(student.tags) as [MatchSection, string[]][]).flatMap(([section, tags]) =>
    tags.map((tag) => [tag, section] as const),
  ),
)

const AGE_RANGES: Record<AgeRange, [number, number]> = {
  '18-30': [18, 30],
  '30-40': [30, 40],
  '40-50': [40, 50],
  '50+': [50, Infinity],
}

const EXPERIENCE_RANGES: Record<ExperienceRange, [number, number]> = {
  '1-2': [1, 2],
  '3-5': [3, 5],
  '6-9': [6, 9],
  '10+': [10, Infinity],
}

const inRange = (value: number, [min, max]: [number, number]) => value >= min && value <= max

function toCard(curator: CuratorRecord): CuratorCard {
  const matchedTags = curator.tags.filter((tag) => sectionOf.has(tag))
  return {
    id: curator.id,
    fullName: curator.fullName,
    position: curator.position,
    company: curator.company,
    photo: curator.photo,
    rating: curator.rating,
    matchedTags,
    forecast: calculateForecast({
      matchedTags: matchedTags.length,
      totalTags: studentTags.length,
      curatorRating: curator.rating,
      studentRating: student.rating,
      curatorProjects: curator.projects,
      studentProjects: student.projects,
    }),
    isBestMatch: false,
    applicationSent: applications.has(curator.id),
    applicationStatus: applications.get(curator.id) ?? null,
    favorite: favorites.has(curator.id),
  }
}

function matchesFilters(curator: CuratorRecord, card: CuratorCard, filters: CuratorFilters) {
  if (filters.onlySent && !card.applicationSent) return false
  if (!inRange(card.forecast.percent, filters.forecast)) return false
  if (!inRange(curator.hoursPerWeek, filters.hours)) return false
  if (filters.durations.length && !filters.durations.some((months) => curator.durations.includes(months))) return false
  if (filters.ages.length && !filters.ages.some((range) => inRange(curator.age, AGE_RANGES[range]))) return false
  if (
    filters.experience.length &&
    !filters.experience.some((range) => inRange(curator.experienceYears, EXPERIENCE_RANGES[range]))
  ) {
    return false
  }
  // «от 4» и «от 4,5» отмечаются вместе — достаточно самого мягкого порога
  if (filters.ratings.length && curator.rating < Math.min(...filters.ratings)) return false
  // «Совпадают цели» и т. п.: в выбранном разделе должен совпасть хотя бы один тег
  if (filters.matches.some((section) => !card.matchedTags.some((tag) => sectionOf.get(tag) === section))) return false
  return true
}

function matchesSearch(curator: CuratorRecord, search: string) {
  const query = search.trim().toLocaleLowerCase('ru')
  if (!query) return true
  return (
    curator.fullName.toLocaleLowerCase('ru').includes(query) ||
    curator.tags.some((tag) => tag.toLocaleLowerCase('ru').includes(query))
  )
}

export function queryCurators({ filters, search, sort }: CuratorsQuery, cursor: number) {
  const found = curators
    .map((curator) => ({ curator, card: toCard(curator) }))
    .filter(({ curator, card }) => matchesFilters(curator, card, filters) && matchesSearch(curator, search))
    .map(({ card }) => card)
    .sort((a, b) => b.forecast.percent - a.forecast.percent || b.rating - a.rating)

  if (found.length) found[0] = { ...found[0], isBestMatch: true }
  if (sort === 'asc') found.reverse()

  const items = found.slice(cursor, cursor + CURATORS_PAGE_SIZE)
  const nextCursor = cursor + CURATORS_PAGE_SIZE < found.length ? cursor + CURATORS_PAGE_SIZE : null
  return { items, total: found.length, nextCursor }
}

export function markApplicationSent(curatorId: string) {
  applications.set(curatorId, 'sent')
}

export function withdrawApplication(curatorId: string) {
  applications.delete(curatorId)
}

export function setFavorite(curatorId: string, favorite: boolean) {
  if (favorite) favorites.set(curatorId, new Date().toISOString())
  else favorites.delete(curatorId)
}

/* ——— Избранное ——— */

export function queryFavorites({ sort, status, search }: FavoritesQuery): CuratorCard[] {
  const found = curators
    .filter((curator) => favorites.has(curator.id) && matchesSearch(curator, search))
    .map(toCard)
    .filter((card) => !status || card.applicationStatus === status)

  const addedAt = (card: CuratorCard) => favorites.get(card.id) ?? ''
  const byForecast = (a: CuratorCard, b: CuratorCard) => b.forecast.percent - a.forecast.percent || b.rating - a.rating
  const compare = {
    forecast: byForecast,
    rating: (a: CuratorCard, b: CuratorCard) => b.rating - a.rating || byForecast(a, b),
    added: (a: CuratorCard, b: CuratorCard) => addedAt(b).localeCompare(addedAt(a)),
  }[sort]
  return found.sort(compare)
}

/* ——— Полная карточка ——— */

const GOAL_TAGS = new Set(student.tags.goals.concat(['Карьера в аналитике', 'Подготовка к собеседованию']))
const INTEREST_TAGS = new Set(['Нейросети', 'Аналитика данных', 'Консалтинг', 'A/B-тесты', 'Computer Vision'])
const studentTagSet = new Set(studentTags)

/** Номер куратора как зерно: у одной анкеты всегда одни и те же сгенерированные проекты и отзывы */
const pick = <T>(pool: readonly T[], seed: number, count: number) =>
  Array.from({ length: count }, (_, index) => pool[(seed * 3 + index * 5) % pool.length])

function generatedExtras(curator: CuratorRecord) {
  const seed = Number(curator.id)
  const toTags = (names: string[]): ProfileTag[] =>
    names
      .map((name) => ({ name, matched: studentTagSet.has(name) }))
      .sort((a, b) => Number(b.matched) - Number(a.matched))
  const skills = curator.tags.filter((tag) => !GOAL_TAGS.has(tag) && !INTEREST_TAGS.has(tag))
  const goals = [...curator.tags.filter((tag) => GOAL_TAGS.has(tag)), 'Подготовка к собеседованию', 'Помощь с резюме']
  const interests = [...curator.tags.filter((tag) => INTEREST_TAGS.has(tag)), seed % 2 ? 'Стартапы' : 'Книги']
  const day = 86_400_000
  return {
    about: `${curator.position} в компании «${curator.company}», ${curator.experienceYears} ${curator.experienceYears < 5 ? 'года' : 'лет'} в профессии. Помогаю студентам выбрать тему, разбить проект на этапы и довести его до защиты: созвоны раз в неделю, разбор кода и презентации, ответы в чате между встречами.`,
    reviewsCount: 5 + ((seed * 7) % 30),
    sections: { skills: toTags(skills), goals: toTags(goals), interests: toTags(interests) },
    projects: pick(PROJECT_POOL, seed, Math.min(curator.projects.total, 8)).map((title, index) => ({
      title,
      score: index < curator.projects.successful ? 70 + ((seed * 11 + index * 7) % 29) : 52 + index,
      url: 'https://teamproject.urfu.ru/',
    })),
    reviews: pick(REVIEW_POOL, seed, 3).map((review, index) => ({
      ...review,
      id: `${curator.id}-r${index}`,
      createdAt: new Date(Date.now() - (index + 1) * (20 + seed) * day).toISOString(),
    })),
  }
}

export function getCuratorProfile(curatorId: string): CuratorProfile | null {
  const curator = curators.find((item) => item.id === curatorId)
  if (!curator) return null
  return {
    ...toCard(curator),
    portrait: portraits[curator.id] ?? curator.photo,
    ...(profileExtras[curator.id] ?? generatedExtras(curator)),
    hoursPerWeek: curator.hoursPerWeek,
    durations: curator.durations,
  }
}

/* ——— Моя команда ——— */

const me = { id: student.id, fullName: student.fullName, group: student.group }
const MAX_TEAM_SIZE = 5

export function getTeamState(): TeamState {
  return { team, invitations }
}

export function searchStudents(search: string, excludeIds: string[]) {
  const query = search.trim().toLocaleLowerCase('ru')
  if (!query) return []
  return students.filter(
    (item) =>
      !excludeIds.includes(item.id) &&
      (item.fullName.toLocaleLowerCase('ru').includes(query) || item.group.toLocaleLowerCase('ru').includes(query)),
  )
}

export function createTeam(input: NewTeam): Team {
  if (team) throw new Error('Вы уже состоите в команде')
  const name = input.name.trim()
  if (!name) throw new Error('Введите название команды')
  const others = students.filter((item) => input.memberIds.includes(item.id))
  team = {
    id: `team-${Date.now()}`,
    name,
    project: input.project.trim(),
    teamprojectUrl: input.teamprojectUrl.trim(),
    members: [me, ...others].slice(0, MAX_TEAM_SIZE),
    status: 'pending',
  }
  return team
}

export function answerInvitation(invitationId: string, accept: boolean) {
  const invitation = invitations.find((item) => item.id === invitationId)
  if (!invitation) throw new Error('Приглашение уже неактуально')
  invitations = invitations.filter((item) => item.id !== invitationId)
  if (!accept) return
  const details = invitationTeams[invitationId]
  team = {
    id: `team-${invitationId}`,
    name: invitation.teamName,
    project: invitation.project,
    teamprojectUrl: details?.teamprojectUrl ?? '',
    members: [...students.filter((item) => details?.memberIds.includes(item.id)), me],
    status: 'approved',
  }
  // Вступив в одну команду, студент не может принять другие приглашения
  invitations = []
}

export function leaveTeam() {
  team = null
}
