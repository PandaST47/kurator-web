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
