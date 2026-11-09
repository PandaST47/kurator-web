import { calculateForecast } from '@/lib/forecast'
import {
  CURATORS_PAGE_SIZE,
  type AgeRange,
  type CuratorCard,
  type CuratorFilters,
  type CuratorsQuery,
  type ExperienceRange,
  type MatchSection,
} from '@/api/types'
import { curators, initialApplications, initialFavorites, student, type CuratorRecord } from './data'

/*
  Макетный сервер: фильтрует, сортирует и режет ленту на страницы так, как это будет делать бэкенд.
  Прогноз совместимости тоже считается здесь — клиент только показывает готовое число.
*/

const applications = new Set(initialApplications)
const favorites = new Set(initialFavorites)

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
  applications.add(curatorId)
}

export function withdrawApplication(curatorId: string) {
  applications.delete(curatorId)
}

export function setFavorite(curatorId: string, favorite: boolean) {
  if (favorite) favorites.add(curatorId)
  else favorites.delete(curatorId)
}
