import { describe, expect, it } from 'vitest'
import { calculateForecast, FORECAST_WEIGHTS, forecastTone } from './forecast'
import { formatAgo, formatShare, plural } from './format'

describe('calculateForecast', () => {
  it('сходится с примером из ТЗ: 69 %', () => {
    // 8 из 10 проектов студента успешны, 7 из 10 у куратора, совпало 4 тега из 10, рейтинги 4,7 и 4,3
    const forecast = calculateForecast({
      matchedTags: 4,
      totalTags: 10,
      curatorRating: 4.3,
      studentRating: 4.7,
      curatorProjects: { successful: 7, total: 10 },
      studentProjects: { successful: 8, total: 10 },
    })
    expect(forecast.percent).toBe(69)
  })

  it('даёт 90 % и разбор, как на карточке Иванова в макете', () => {
    const forecast = calculateForecast({
      matchedTags: 7,
      totalTags: 8,
      curatorRating: 4.9,
      studentRating: 4.8,
      curatorProjects: { successful: 9, total: 10 },
      studentProjects: { successful: 8, total: 10 },
    })
    expect(forecast.percent).toBe(90)
    expect(forecast.parts).toEqual({
      tags: 0.875,
      curatorRating: expect.closeTo(0.98),
      curatorProjects: 0.9,
      studentRating: expect.closeTo(0.96),
      studentProjects: 0.8,
    })
  })

  it('не делит на ноль, если проектов ещё нет', () => {
    const forecast = calculateForecast({
      matchedTags: 0,
      totalTags: 0,
      curatorRating: 5,
      studentRating: 5,
      curatorProjects: { successful: 0, total: 0 },
      studentProjects: { successful: 0, total: 0 },
    })
    expect(forecast.percent).toBe(35)
  })

  it('веса в сумме дают единицу', () => {
    const sum = Object.values(FORECAST_WEIGHTS).reduce((a, b) => a + b, 0)
    expect(sum).toBeCloseTo(1)
  })
})

describe('format', () => {
  it('пишет доли по-русски', () => {
    expect(formatShare(0.875)).toBe('87,5%')
    expect(formatShare(0.98)).toBe('98%')
  })

  it('согласует число и слово', () => {
    expect(plural(1, ['куратор', 'куратора', 'кураторов'])).toBe('куратор')
    expect(plural(24, ['куратор', 'куратора', 'кураторов'])).toBe('куратора')
    expect(plural(11, ['куратор', 'куратора', 'кураторов'])).toBe('кураторов')
    expect(plural(25, ['куратор', 'куратора', 'кураторов'])).toBe('кураторов')
  })
})

describe('forecastTone', () => {
  it('красит чип как в компоненте Frame 13: 90 %, 73 % и 49 %', () => {
    expect(forecastTone(90)).toBe('high')
    expect(forecastTone(73)).toBe('mid')
    expect(forecastTone(49)).toBe('low')
  })

  it('относит границы к верхнему цвету', () => {
    expect(forecastTone(80)).toBe('high')
    expect(forecastTone(79)).toBe('mid')
    expect(forecastTone(60)).toBe('mid')
    expect(forecastTone(59)).toBe('low')
  })
})

describe('formatAgo', () => {
  const now = new Date('2026-11-20T12:00:00Z').getTime()
  const at = (ms: number) => new Date(now - ms).toISOString()
  const hour = 3_600_000
  const day = 24 * hour

  it('подписывает время как в макете', () => {
    expect(formatAgo(at(2 * hour), now)).toBe('2 часа назад')
    expect(formatAgo(at(2 * day), now)).toBe('2 дня назад')
    expect(formatAgo(at(62 * day), now)).toBe('2 месяца назад')
    expect(formatAgo(at(183 * day), now)).toBe('6 месяцев назад')
    expect(formatAgo(at(5 * 60_000), now)).toBe('только что')
  })
})
