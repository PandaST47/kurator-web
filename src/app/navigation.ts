import type { Role } from '@/api/mock/workspace'
export const homes = { student: '/', mentor: '/mentor', admin: '/admin' }
export const navigation: Record<Role, string[][]> = {
  student: [
    ['/calendar', 'Календарь'],
    ['/chat', 'Чат'],
    ['/favorites', 'Избранное'],
    ['/applications', 'Мои заявки'],
    ['/team', 'Моя команда'],
  ],
  mentor: [
    ['/mentor', 'Заявки'],
    ['/students', 'Мои студенты'],
    ['/calendar', 'Календарь'],
    ['/chat', 'Чат'],
    ['/favorites', 'Избранное'],
  ],
  admin: [
    ['/admin', 'Согласование'],
    ['/teams', 'Команды'],
    ['/support', 'Обращения'],
    ['/chat', 'Чат'],
  ],
}
