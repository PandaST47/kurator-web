/** Разделы из шапки макета. Пока готова только главная студента, остальные открывают заглушку */
export const NAV_ITEMS = [
  { to: '/calendar', label: 'Календарь' },
  { to: '/chat', label: 'Чат' },
  { to: '/favorites', label: 'Избранное' },
  { to: '/team', label: 'Моя команда' },
] as const
