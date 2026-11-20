/** Разделы из шапки макета (в ноябрьской версии «Моя команда» заменена на «Мои заявки») */
export const NAV_ITEMS = [
  { to: '/calendar', label: 'Календарь' },
  { to: '/chat', label: 'Чат' },
  { to: '/favorites', label: 'Избранное' },
  { to: '/applications', label: 'Мои заявки' },
] as const

/** Разделы, которые ушли из шапки в меню под бургером */
export const MENU_ITEMS = [{ to: '/team', label: 'Моя команда' }] as const
