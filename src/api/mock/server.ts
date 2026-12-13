import { current, save, submit, withdraw, activeRequest, myId, personName, rating, tags } from './workspace'
import { calculateForecast } from '@/lib/forecast'
import {
  CURATORS_PAGE_SIZE,
  type AgeRange,
  type CuratorCard,
  type CuratorProfile,
  type FavoritesQuery,
  type NewTeam,
  type TeamDraft,
  type TeamMember,
  type ProfileTag,
  type Team,
  type TeamState,
  type CuratorFilters,
  type CuratorsQuery,
  type ExperienceRange,
  type MatchSection,
} from '@/api/types'
import {
  curators,
  invitationTeams,
  portraits,
  PROJECT_POOL,
  profileExtras,
  REVIEW_POOL,
  classmates,
  me,
  student,
  type ClassmateRecord,
  type CuratorRecord,
} from './data'

/*
  Макетный сервер: фильтрует, сортирует и режет ленту на страницы так, как это будет делать бэкенд.
  Прогноз совместимости тоже считается здесь — клиент только показывает готовое число.
*/

const favorites = new Map(current().favorites)
let { team, invitations } = current().team
const details = current().people[myId]
if (details) {
  student.fullName = me.fullName = details.name
  if (team) for (const m of team.members) if (m.id === myId) m.fullName = details.name
  student.firstName = details.name.trim().split(/\s+/)[1] || details.name
  student.tags = { skills: tags(details.skills), interests: tags(details.interests), goals: tags(details.goals) }
  student.profileCompleteness = Object.values(student.tags).every((v) => v.length) && details.about ? 1 : 0.7
}
for (const c of curators) {
  const profile = current().people[c.id]
  if (profile) {
    c.fullName = profile.name
    c.tags = tags([profile.skills, profile.goals, profile.interests].join(','))
    c.hoursPerWeek = profile.hours
    c.durations = profile.durations as typeof c.durations
  }
}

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
    rating: rating(curator.id, curator.rating),
    matchedTags,
    forecast: calculateForecast({
      matchedTags: matchedTags.length,
      totalTags: studentTags.length,
      curatorRating: rating(curator.id, curator.rating),
      studentRating: rating(myId, student.rating),
      curatorProjects: curator.projects,
      studentProjects: student.projects,
    }),
    isBestMatch: false,
    applicationSent: !!activeRequest(curator.id),
    applicationStatus: activeRequest(curator.id)?.status ?? null,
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
  submit(curatorId)
}

export function withdrawApplication(curatorId: string) {
  withdraw(curatorId)
}

export function setFavorite(curatorId: string, favorite: boolean) {
  if (favorite) favorites.set(curatorId, new Date().toISOString())
  else favorites.delete(curatorId)
  save({ favorites: [...favorites] })
}

/* ——— Избранное ——— */

export function queryFavorites({ sort, status, search }: FavoritesQuery): CuratorCard[] {
  const found = curators
    .filter((curator) => favorites.has(curator.id) && matchesSearch(curator, search))
    .map(toCard)
    .filter((card) => !status || card.applicationStatus === status)

  const addedAt = (card: CuratorCard) => favorites.get(card.id) ?? ''
  const byForecast = (a: CuratorCard, b: CuratorCard) => b.forecast.percent - a.forecast.percent || b.rating - a.rating
  const compare = {
    forecast: byForecast,
    rating: (a: CuratorCard, b: CuratorCard) => b.rating - a.rating || byForecast(a, b),
    added: (a: CuratorCard, b: CuratorCard) => addedAt(b).localeCompare(addedAt(a)),
  }[sort]
  return found.sort(compare)
}

/* ——— Полная карточка ——— */

const GOAL_TAGS = new Set(student.tags.goals.concat(['Карьера в аналитике', 'Подготовка к собеседованию']))
const INTEREST_TAGS = new Set(['Нейросети', 'Аналитика данных', 'Консалтинг', 'A/B-тесты', 'Computer Vision'])
const studentTagSet = new Set(studentTags)

/** Номер куратора как зерно: у одной анкеты всегда одни и те же сгенерированные проекты и отзывы */
const pick = <T>(pool: readonly T[], seed: number, count: number) =>
  Array.from({ length: count }, (_, index) => pool[(seed * 3 + index * 5) % pool.length])

function generatedExtras(curator: CuratorRecord) {
  const seed = Number(curator.id)
  const toTags = (names: string[]): ProfileTag[] =>
    names
      .map((name) => ({ name, matched: studentTagSet.has(name) }))
      .sort((a, b) => Number(b.matched) - Number(a.matched))
  const skills = curator.tags.filter((tag) => !GOAL_TAGS.has(tag) && !INTEREST_TAGS.has(tag))
  const goals = [...curator.tags.filter((tag) => GOAL_TAGS.has(tag)), 'Подготовка к собеседованию', 'Помощь с резюме']
  const interests = [...curator.tags.filter((tag) => INTEREST_TAGS.has(tag)), seed % 2 ? 'Стартапы' : 'Книги']
  const day = 86_400_000
  return {
    about: `${curator.position} в компании «${curator.company}», ${curator.experienceYears} ${curator.experienceYears < 5 ? 'года' : 'лет'} в профессии. Помогаю студентам выбрать тему, разбить проект на этапы и довести его до защиты: созвоны раз в неделю, разбор кода и презентации, ответы в чате между встречами.`,
    reviewsCount: 5 + ((seed * 7) % 30),
    sections: { skills: toTags(skills), goals: toTags(goals), interests: toTags(interests) },
    projects: pick(PROJECT_POOL, seed, Math.min(curator.projects.total, 8)).map((title, index) => ({
      title,
      score: index < curator.projects.successful ? 70 + ((seed * 11 + index * 7) % 29) : 52 + index,
      url: 'https://teamproject.urfu.ru/',
    })),
    reviews: pick(REVIEW_POOL, seed, 3).map((review, index) => ({
      ...review,
      id: `${curator.id}-r${index}`,
      createdAt: new Date(Date.now() - (index + 1) * (20 + seed) * day).toISOString(),
    })),
  }
}

export function getCuratorProfile(curatorId: string): CuratorProfile | null {
  const curator = curators.find((item) => item.id === curatorId)
  if (!curator) return null
  const extra = profileExtras[curator.id] ?? generatedExtras(curator)
  const info = current().people[curator.id]
  const added = current()
    .reviews.filter((r) => r.to === curator.id)
    .map((r) => ({
      author: personName(r.from),
      rating: r.stars.reduce((a, b) => a + b, 0) / 5,
      text: r.text,
      id: String(r.at),
      createdAt: new Date(r.at).toISOString(),
    }))
  const sections = { ...extra.sections }
  if (details || info)
    for (const key of ['goals', 'skills', 'interests'] as const) {
      const names = info ? tags(info[key]) : extra.sections[key].map((t) => t.name)
      sections[key] = names
        .map((name) => ({ name, matched: studentTagSet.has(name) }))
        .sort((a, b) => Number(b.matched) - Number(a.matched))
    }
  return {
    ...toCard(curator),
    portrait: portraits[curator.id] ?? curator.photo,
    ...extra,
    sections,
    about: info?.about ?? extra.about,
    reviewsCount: extra.reviewsCount + added.length,
    reviews: [...added, ...extra.reviews],
    hoursPerWeek: curator.hoursPerWeek,
    durations: curator.durations,
  }
}

/* ——— Моя команда ——— */

const MAX_TEAM_SIZE = 5

/** Когда отправлено приглашение: однокурсник «отвечает» через acceptsAfterMs после этого момента */
const invitedAt = new Map<string, number>(current().invites)
export function refreshCollections() {
  const stored = current()
  team = stored.team.team
  invitations = stored.team.invitations
  invitedAt.clear()
  for (const [k, v] of stored.invites) invitedAt.set(k, v)
  favorites.clear()
  for (const [k, v] of stored.favorites) favorites.set(k, v)
}

const findClassmate = (id: string) => (id === me.id ? me : classmates.find((item) => item.id === id))

function toMember(record: ClassmateRecord, invited = false): TeamMember {
  const { id, fullName, group, photo, rating, role } = record
  if (invited) invitedAt.set(id, Date.now())
  return { id, fullName, group, photo, rating, role, invited, myScore: null }
}

function requireTeam() {
  if (!team) throw new Error('Вы пока не состоите в команде')
  applyAnswers(team)
  return team
}

function requireLead() {
  const current = requireTeam()
  if (current.leadId !== me.id) throw new Error('Это может сделать только тимлид')
  if (current.status === 'completed') throw new Error('Проект завершён — состав больше не меняется')
  return current
}

/** Приглашённые, у которых вышло время «подумать», становятся участниками */
function applyAnswers(current: Team) {
  const now = Date.now()
  for (const member of current.members) {
    const delay = findClassmate(member.id)?.acceptsAfterMs
    if (member.invited && delay != null && now - (invitedAt.get(member.id) ?? now) >= delay) member.invited = false
  }
}

export function getTeamState(): TeamState {
  if (team) applyAnswers(team)
  return { team: team?.members.some((m) => m.id === myId) ? team : null, invitations }
}
export function storeTeam() {
  save({ team: { team, invitations }, invites: [...invitedAt] })
}

export function searchStudents(search: string, excludeIds: string[]) {
  const query = search.trim().toLocaleLowerCase('ru')
  if (!query) return []
  return classmates
    .filter(
      (item) =>
        !excludeIds.includes(item.id) &&
        (item.fullName.toLocaleLowerCase('ru').includes(query) || item.group.toLocaleLowerCase('ru').includes(query)),
    )
    .map(({ id, fullName, group }) => ({ id, fullName, group }))
}

/** Однокурсники в том порядке, в каком их добавили в список */
function invitees(memberIds: string[]) {
  return memberIds.flatMap((id) => classmates.filter((item) => item.id === id))
}

function cleanDraft(input: TeamDraft) {
  const name = input.name.trim()
  if (!name) throw new Error('Введите название команды')
  return { name, project: input.project.trim(), teamprojectUrl: input.teamprojectUrl.trim() }
}

export function createTeam(input: NewTeam): Team {
  if (team?.members.some((m) => m.id === myId)) throw new Error('Вы уже состоите в команде')
  const others = input.solo ? [] : invitees(input.memberIds).slice(0, MAX_TEAM_SIZE - 1)
  team = {
    id: `team-${Date.now()}`,
    ...cleanDraft(input),
    members: [toMember(me), ...others.map((item) => toMember(item, true))],
    leadId: me.id,
    curator: null,
    solo: input.solo,
    status: 'active',
  }
  return team
}

/** «Сохранить» в окне «Редактировать команду»: убранные из списка исключаются, новые получают приглашение */
export function updateTeam(input: TeamDraft): Team {
  const current = requireLead()
  const keep = current.members.filter((member) => member.id === me.id || input.memberIds.includes(member.id))
  const added = current.solo ? [] : invitees(input.memberIds.filter((id) => !keep.some((member) => member.id === id)))
  team = {
    ...current,
    ...cleanDraft(input),
    members: [...keep, ...added.map((item) => toMember(item, true))].slice(0, MAX_TEAM_SIZE),
  }
  return team
}

export function inviteMember(studentId: string) {
  const current = requireLead()
  if (current.solo) throw new Error('В одиночном проекте нет других участников')
  if (current.members.length >= MAX_TEAM_SIZE) throw new Error(`В команде не больше ${MAX_TEAM_SIZE} человек`)
  if (current.members.some((member) => member.id === studentId)) throw new Error('Этот студент уже в команде')
  const record = classmates.find((item) => item.id === studentId)
  if (!record) throw new Error('Студент не найден')
  current.members.push(toMember(record, true))
}

/** «Исключить из команды» и «Отменить приглашение» — для сервера это одно действие */
export function removeMember(studentId: string) {
  const current = requireLead()
  if (studentId === me.id) throw new Error('Тимлид не может исключить себя — передайте роль или удалите команду')
  current.members = current.members.filter((member) => member.id !== studentId)
  invitedAt.delete(studentId)
}

export function transferLead(studentId: string) {
  const current = requireLead()
  const member = current.members.find((item) => item.id === studentId)
  if (!member || member.invited) throw new Error('Роль тимлида можно передать только участнику команды')
  current.leadId = studentId
}

export function completeProject() {
  const current = requireLead()
  // Кто так и не ответил на приглашение, в завершённый проект не попадает
  current.members = current.members.filter((member) => !member.invited)
  current.status = 'completed'
}

export function rateMember(studentId: string, score: number) {
  const current = requireTeam()
  if (current.status !== 'completed') throw new Error('Оценить участников можно после завершения проекта')
  if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error('Оценка — от 1 до 5')
  const member = current.members.find((item) => item.id === studentId && item.id !== me.id)
  if (!member) throw new Error('Участник не найден')
  member.myScore = score
}

export function deleteTeam() {
  requireLead()
  team = null
}

export function answerInvitation(invitationId: string, accept: boolean) {
  const invitation = invitations.find((item) => item.id === invitationId)
  if (!invitation) throw new Error('Приглашение уже неактуально')
  invitations = invitations.filter((item) => item.id !== invitationId)
  if (!accept) return
  const details = invitationTeams[invitationId]
  const accepted = invitees(details?.memberIds ?? [])
  team = {
    id: `team-${invitationId}`,
    name: invitation.teamName,
    project: invitation.project,
    teamprojectUrl: details?.teamprojectUrl ?? '',
    // Порядок как в макете: тимлид, участники, затем вы и те, кто ещё не ответил
    members: [
      ...accepted.map((item) => toMember(item)),
      toMember(me),
      ...invitees(details?.invitedIds ?? []).map((item) => toMember(item, true)),
    ],
    leadId: details?.leadId ?? accepted[0]?.id ?? me.id,
    curator: null,
    solo: false,
    status: 'active',
  }
  // Вступив в одну команду, студент не может принять другие приглашения
  invitations = []
}

/** Участник выходит сам; тимлиду сначала нужно передать роль. Из завершённого проекта может выйти любой. */
export function leaveTeam() {
  const current = requireTeam()
  if (current.leadId === me.id && current.status === 'active' && current.members.length > 1) {
    throw new Error('Сначала передайте роль тимлида другому участнику')
  }
  team = null
}

export function adminUpdateTeam(memberId: string | null, mentorId?: string) {
  if (current().role !== 'admin' || !team) return
  if (memberId) {
    const existing = team.members.find((m) => m.id === memberId)
    if (existing) {
      team.members = team.members.filter((m) => m !== existing)
      if (team.leadId === memberId) team.leadId = team.members[0]?.id ?? ''
      if (!team.members.length) team = null
    } else {
      const member = findClassmate(memberId)
      if (member && team.members.length < MAX_TEAM_SIZE) {
        team.solo = false
        team.members.push(toMember(member))
      }
    }
  }
  if (team && mentorId !== undefined) team.curator = mentorId ? personName(mentorId) : null
  storeTeam()
}

export function chooseMemberRole(value: string) {
  const member = team?.members.find((m) => m.id === myId)
  if (!member || team?.status !== 'active' || current().role !== 'student') return
  member.role = value
  storeTeam()
}
