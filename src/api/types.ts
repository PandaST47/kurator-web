/*
  Контракт между веб-клиентом и API. Пока бэкенда нет, его отдаёт макетный сервер из api/mock:
  те же типы, задержка сети и расчёт прогноза на стороне «сервера», как договорились в архитектуре.
*/

/** Сколько карточек отдаёт одна страница ленты */
export const CURATORS_PAGE_SIZE = 6

export type MentorshipDuration = 1 | 3 | 6 | 12
export type AgeRange = '18-30' | '30-40' | '40-50' | '50+'
export type ExperienceRange = '1-2' | '3-5' | '6-9' | '10+'
export type MatchSection = 'goals' | 'interests' | 'skills'
export type RatingThreshold = 4 | 4.5 | 5
export type SortOrder = 'desc' | 'asc'

/**
 * Слагаемые прогноза успешной совместной работы, каждое — доля от 0 до 1.
 * Формула из ТЗ: (УС·0,15 + УК·0,2 + Т·0,3 + РС·0,1 + РК·0,25) · 100.
 */
export interface ForecastParts {
  tags: number
  curatorRating: number
  curatorProjects: number
  studentRating: number
  studentProjects: number
}

export interface Forecast {
  /** Итог в процентах, округлённый до целого */
  percent: number
  parts: ForecastParts
}

/** Краткая карточка куратора в ленте студента */
export interface CuratorCard {
  id: string
  fullName: string
  position: string
  company: string
  photo: string | null
  rating: number
  /** Совпавшие со студентом теги, самые важные — первыми */
  matchedTags: string[]
  forecast: Forecast
  isBestMatch: boolean
  applicationSent: boolean
  /** Где заявка сейчас; null — студент ещё не подавал */
  applicationStatus: ApplicationStatus | null
  favorite: boolean
}

/** Статусы заявки из компонента «Теги» ноябрьского макета */
export type ApplicationStatus = 'sent' | 'review' | 'accepted' | 'rejected'

export interface CuratorFilters {
  onlySent: boolean
  forecast: [number, number]
  durations: MentorshipDuration[]
  matches: MatchSection[]
  ages: AgeRange[]
  ratings: RatingThreshold[]
  hours: [number, number]
  experience: ExperienceRange[]
}

export interface CuratorsQuery {
  filters: CuratorFilters
  search: string
  sort: SortOrder
}

export interface CuratorsPage {
  items: CuratorCard[]
  total: number
  nextCursor: number | null
}

export interface StudentProfile {
  id: string
  fullName: string
  group: string
  firstName: string
  photo: string
  coins: number
  /** Заполненность анкеты, от 0 до 1 */
  profileCompleteness: number
}

/* ——— Полная карточка куратора (фреймы «Полная карточка куратора», три вкладки) ——— */

export interface ProfileTag {
  name: string
  /** Совпадает с анкетой студента — в макете такие теги залиты */
  matched: boolean
}

export interface CuratorProject {
  title: string
  /** Итоговый балл БРС, 0–100 */
  score: number
  url: string
}

export interface CuratorReview {
  id: string
  author: string
  rating: number
  /** ISO-дата, «2 месяца назад» считает клиент */
  createdAt: string
  text: string
}

export interface CuratorProfile extends CuratorCard {
  /** Вертикальное фото 3 : 4 для полной карточки; в ленте — горизонтальная обрезка */
  portrait: string | null
  about: string
  reviewsCount: number
  sections: {
    skills: ProfileTag[]
    goals: ProfileTag[]
    interests: ProfileTag[]
  }
  hoursPerWeek: number
  durations: MentorshipDuration[]
  projects: CuratorProject[]
  reviews: CuratorReview[]
}

/* ——— Избранное ——— */

export type FavoritesSort = 'forecast' | 'rating' | 'added'

export interface FavoritesQuery {
  sort: FavoritesSort
  status: ApplicationStatus | null
  search: string
}

/* ——— Моя команда ——— */

export interface StudentShort {
  id: string
  fullName: string
  group: string
}

export interface TeamInvitation {
  id: string
  from: string
  teamName: string
  project: string
  createdAt: string
}

export interface Team {
  id: string
  name: string
  project: string
  teamprojectUrl: string
  members: StudentShort[]
  /** Команду одобряет админ, только потом можно подавать заявку куратору */
  status: 'pending' | 'approved'
}

export interface NewTeam {
  name: string
  project: string
  teamprojectUrl: string
  memberIds: string[]
}

export interface TeamState {
  team: Team | null
  invitations: TeamInvitation[]
}
