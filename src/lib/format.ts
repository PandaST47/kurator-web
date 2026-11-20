const percentFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

/** 0.875 → «87,5%». Доли хранятся от 0 до 1, как в формуле прогноза. */
export function formatShare(share: number) {
  return `${percentFormat.format(share * 100)}%`
}

/**
 * Русское согласование числа и слова: plural(24, ['куратор', 'куратора', 'кураторов']) → «куратора».
 */
export function plural(count: number, [one, few, many]: readonly [string, string, string]) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** «2 часа назад», «4 месяца назад» — подписи у отзывов и приглашений из макета */
export function formatAgo(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime())
  const unit = (count: number, forms: readonly [string, string, string]) => `${count} ${plural(count, forms)} назад`
  if (diff < HOUR) return 'только что'
  if (diff < DAY) return unit(Math.floor(diff / HOUR), ['час', 'часа', 'часов'])
  if (diff < 30 * DAY) return unit(Math.floor(diff / DAY), ['день', 'дня', 'дней'])
  if (diff < 365 * DAY) return unit(Math.floor(diff / (30 * DAY)), ['месяц', 'месяца', 'месяцев'])
  return unit(Math.floor(diff / (365 * DAY)), ['год', 'года', 'лет'])
}
