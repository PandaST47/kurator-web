import type {
  AgeRange,
  CuratorFilters,
  ExperienceRange,
  MatchSection,
  MentorshipDuration,
  RatingThreshold,
} from '@/api/types'

/** Состояние фильтров на макете: прогноз 75–100 %, 7–12 часов в неделю, остальное не выбрано */
export const DEFAULT_FILTERS: CuratorFilters = {
  onlySent: false,
  forecast: [75, 100],
  durations: [],
  matches: [],
  ages: [],
  ratings: [],
  hours: [7, 12],
  experience: [],
}

export const FORECAST_RANGE = { min: 0, max: 100 } as const
export const HOURS_RANGE = { min: 1, max: 12 } as const

export const DURATION_OPTIONS: ReadonlyArray<{ value: MentorshipDuration; label: string }> = [
  { value: 1, label: '1 месяц' },
  { value: 3, label: '3 месяца' },
  { value: 6, label: '6 месяцев' },
  { value: 12, label: '12 месяцев' },
]

export const MATCH_OPTIONS: ReadonlyArray<{ value: MatchSection; label: string }> = [
  { value: 'goals', label: 'Совпадают цели' },
  { value: 'interests', label: 'Совпадают интересы' },
  { value: 'skills', label: 'Совпадают навыки' },
]

export const AGE_OPTIONS: ReadonlyArray<{ value: AgeRange; label: string }> = [
  { value: '18-30', label: '18-30' },
  { value: '30-40', label: '30-40' },
  { value: '40-50', label: '40-50' },
  { value: '50+', label: '50+' },
]

export const RATING_OPTIONS: ReadonlyArray<{ value: RatingThreshold; label: string }> = [
  { value: 4, label: 'от 4' },
  { value: 4.5, label: 'от 4,5' },
  { value: 5, label: '5' },
]

export const EXPERIENCE_OPTIONS: ReadonlyArray<{ value: ExperienceRange; label: string }> = [
  { value: '1-2', label: '1-2 года' },
  { value: '3-5', label: '3-5 лет' },
  { value: '6-9', label: '6-9 лет' },
  { value: '10+', label: '10+ лет' },
]
