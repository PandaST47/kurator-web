import type { Forecast, ForecastParts } from '@/api/types'

/** Веса слагаемых из ТЗ «Функционал», раздел «Формула прогноза успешной совместной работы» */
export const FORECAST_WEIGHTS: Readonly<ForecastParts> = {
  tags: 0.3,
  curatorRating: 0.25,
  curatorProjects: 0.2,
  studentRating: 0.1,
  studentProjects: 0.15,
}

/** Подписи слагаемых в том порядке, в каком их показывает подсказка на карточке */
export const FORECAST_LABELS: ReadonlyArray<[keyof ForecastParts, string]> = [
  ['tags', 'Теги'],
  ['curatorRating', 'Рейтинг куратора'],
  ['curatorProjects', 'Усп. проекты куратора'],
  ['studentRating', 'Рейтинг студента'],
  ['studentProjects', 'Усп. проекты студента'],
]

export interface ForecastInput {
  matchedTags: number
  totalTags: number
  /** Рейтинг по пятибалльной шкале */
  curatorRating: number
  studentRating: number
  /** Проекты, оценённые на 60–100 баллов БРС, и все проекты */
  curatorProjects: { successful: number; total: number }
  studentProjects: { successful: number; total: number }
}

const share = (part: number, whole: number) => (whole > 0 ? part / whole : 0)

export function calculateForecast(input: ForecastInput): Forecast {
  const parts: ForecastParts = {
    tags: share(input.matchedTags, input.totalTags),
    curatorRating: input.curatorRating / 5,
    curatorProjects: share(input.curatorProjects.successful, input.curatorProjects.total),
    studentRating: input.studentRating / 5,
    studentProjects: share(input.studentProjects.successful, input.studentProjects.total),
  }
  const score = (Object.keys(FORECAST_WEIGHTS) as (keyof ForecastParts)[]).reduce(
    (sum, key) => sum + parts[key] * FORECAST_WEIGHTS[key],
    0,
  )
  return { percent: Math.round(score * 100), parts }
}
