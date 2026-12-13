import { useSyncExternalStore } from 'react'
import type { ApplicationStatus, TeamState } from '../types'
import { classmates, curators, initialApplications, initialFavorites, initialInvitations, me, student } from './data'

export type Role = 'student' | 'mentor' | 'admin'
export interface RequestRow {
  id: string
  studentId: string
  mentor: string
  status: ApplicationStatus
  at: number
  reviewed?: boolean
  teamId?: string
}
export interface Meeting {
  members?: string[]
  id: string
  mentor: string
  studentId: string
  title: string
  date: string
  time: string
  link: string
  project: string
}
export interface Message {
  id: string
  from: string
  to: string
  body: string
  at: number
  pinned?: boolean
  edited?: boolean
  attachment?: { name: string; url: string }
}
export interface Details {
  name: string
  email: string
  about: string
  skills: string
  interests: string
  goals: string
  hours: number
  experience: string
  durations: number[]
}
export interface Review {
  from: string
  to: string
  text: string
  stars: number[]
  at: number
}
interface Workspace {
  role: Role
  mentor: string
  requests: RequestRow[]
  favorites: [string, string][]
  saved: string[]
  groups: Record<string, { members: string[]; mentor: string }>
  team: TeamState
  invites: [string, number][]
  meetings: Meeting[]
  messages: Message[]
  people: Record<string, Details>
  reviews: Review[]
  notices: { person: string; title: string; at: number; to: string }[]
  tickets: { from: string; body: string; contact: string; at: number; closed: boolean }[]
}
export const myId = student.id
export const students = [me, ...classmates]
export const roles = { student: 'Студент', mentor: 'Куратор', admin: 'Администратор' }
export const dayKey = (d: Date) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
export const shortName = (name: string) => name.split(' ').slice(0, 2).join(' ')
export const firstName = (name: string) => name.trim().split(/\s+/)[1] || 'Студент'
export const screenDemo = typeof window !== 'undefined' && window.name === 'kurator-tour'
export const account = typeof window !== 'undefined' && !screenDemo ? sessionStorage.getItem('kurator.user') || '' : ''
const key = 'kurator.v2.' + (account || 'demo')
const now = Date.now()
const day = 86400000
function seed(): Workspace {
  const first = account ? localStorage.getItem('kurator.first.' + account) : null
  const created = account
    ? []
    : Array.from(initialApplications, ([mentor, status], i) => ({
        id: 'initial-' + mentor,
        mentor,
        status,
        studentId: myId,
        at: now - (i + 1) * day,
        reviewed: status !== 'sent',
      }))
  return {
    role: 'student',
    mentor: '1',
    requests: [
      ...created,
      ...['sent', 'sent', 'review', 'accepted'].map((status, i) => ({
        id: 'trial-' + i,
        mentor: '1',
        studentId: ['s-1', 's-3', 's-2', 's-6'][i],
        status: status as ApplicationStatus,
        at: now - (i + 3) * day,
        reviewed: status !== 'sent',
      })),
    ],
    favorites: account ? [] : [...initialFavorites],
    saved: [],
    groups: {},
    team: { team: null, invitations: account ? [] : initialInvitations },
    invites: [],
    meetings: account
      ? []
      : [0, 2, 6].map((shift, i) => ({
          id: 'm-' + i,
          mentor: '14',
          studentId: myId,
          title: ['План на неделю', 'Разбор прототипа', 'Подготовка к защите'][i],
          date: dayKey(new Date(now + shift * day)),
          time: ['16:00', '12:30', '18:00'][i],
          link: '',
          project: 'Аналитика данных',
        })),
    messages: account
      ? []
      : [
          {
            id: 'welcome',
            from: '14',
            to: myId,
            body: 'Анна, добрый день! Встреча уже в календаре. Пришлите, пожалуйста, прототип перед созвоном.',
            at: now - 550000,
          },
        ],
    people: first ? { [myId]: JSON.parse(first) } : {},
    reviews: [],
    tickets: [],
    notices: account
      ? []
      : [
          { person: myId, title: 'Есть приглашения в команду', to: '/team', at: now - 7200000 },
          { person: myId, title: 'Новая встреча «План на неделю»', to: '/calendar', at: now - 3600000 },
        ],
  }
}
function load(): Workspace {
  if (typeof window === 'undefined' || screenDemo) return seed()
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? seed()
  } catch {
    return seed()
  }
}
let state = load()
let lastSaved = typeof window !== 'undefined' && !screenDemo ? localStorage.getItem(key) : null
export function syncWorkspace(refresh: () => void) {
  if (typeof window === 'undefined' || screenDemo) return
  window.addEventListener('storage', (event) => {
    if (event.key !== key || event.newValue === lastSaved) return
    lastSaved = localStorage.getItem(key)
    state = { ...load(), role: state.role, mentor: state.mentor }
    listeners.forEach((fn) => fn())
    refresh()
  })
}

const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export const current = () => state
export const useWorkspace = () => useSyncExternalStore(subscribe, current)
export const actor = (s: Workspace) => (s.role === 'student' ? myId : s.role === 'mentor' ? s.mentor : 'admin')
export function save(changes: Partial<Workspace>) {
  const next = { ...state, ...changes }
  if (typeof window !== 'undefined' && !screenDemo) {
    try {
      if (localStorage.getItem(key) !== lastSaved) {
        window.alert('Данные изменены в соседней вкладке. Обновите страницу и повторите действие.')
        return false
      }
      const data = JSON.stringify(next)
      localStorage.setItem(key, data)
      lastSaved = data
    } catch {
      window.alert('Не хватает места для сохранения. Уменьшите размер файла.')
      return false
    }
  }
  state = next
  listeners.forEach((fn) => fn())
  return true
}
export function notify(person: string, title: string, to: string) {
  return [{ person, title, to, at: Date.now() }, ...state.notices].slice(0, 200)
}
export function personName(id: string) {
  const name =
    state.people[id]?.name ??
    students.find((p) => p.id === id)?.fullName ??
    curators.find((p) => p.id === id)?.fullName ??
    'Администратор'
  return state.role === 'mentor' && id.startsWith('s-') ? firstName(name) : name
}
export function activeRequest(id: string) {
  return state.requests.find((r) => r.studentId === myId && r.mentor === id)
}
export function canApply() {
  const team = state.team.team
  return (
    state.role === 'student' &&
    (!team || !team.members.some((m) => m.id === myId) || (team.leadId === myId && team.status === 'active'))
  )
}
export function submit(id: string) {
  if (!canApply() || activeRequest(id) || !curators.some((c) => c.id === id)) throw Error('Нельзя подать эту заявку')
  const at = Date.now()
  const row: RequestRow = {
    id: String(at),
    mentor: id,
    studentId: myId,
    status: 'sent',
    at,
    teamId: state.team.team?.members.some((v) => v.id === myId) ? state.team.team.id : undefined,
  }
  save({ requests: [row, ...state.requests], notices: notify(id, 'Новая заявка на наставничество', '/mentor') })
}
export function withdraw(id: string) {
  const row = activeRequest(id)
  if (state.role !== 'student' || row?.status !== 'sent') throw Error('Отозвать можно только отправленную заявку')
  save({ requests: state.requests.filter((r) => r !== row), notices: notify(id, 'Студент отозвал заявку', '/mentor') })
}
export function decide(ids: string[], approve: boolean) {
  const admin = state.role === 'admin'
  const status: ApplicationStatus = approve ? (admin ? 'accepted' : 'review') : 'rejected'
  const notices = [...state.notices]
  const requests = state.requests.map((r) => {
    if (
      !ids.includes(r.id) ||
      !(admin ? r.status === 'review' : state.role === 'mentor' && r.mentor === state.mentor && r.status === 'sent')
    )
      return r
    const title =
      shortName(personName(r.mentor)) +
      ' · ' +
      { review: 'заявка у администратора', accepted: 'заявка одобрена', rejected: 'заявка отклонена' }[status]
    notices.unshift({ person: r.studentId, title, to: '/applications', at: Date.now() })
    if (admin) notices.unshift({ person: r.mentor, title, to: '/mentor', at: Date.now() })
    if (status === 'accepted' && r.teamId && state.team.team?.id === r.teamId)
      state.team.team.curator = personName(r.mentor)
    return { ...r, status, reviewed: admin }
  })
  save({ requests, notices })
}
export function setMeeting(m: Meeting) {
  const group = assigned().find((r) => r.studentId === m.studentId && r.mentor === m.mentor)
  const members = group?.members ?? [m.studentId]
  if (
    state.meetings.some((v) => v.id === m.id && v.mentor !== state.mentor) ||
    state.role !== 'mentor' ||
    state.mentor !== m.mentor ||
    !m.title.trim() ||
    !m.project.trim() ||
    !m.date ||
    !m.time ||
    !group
  )
    return false
  if (
    state.meetings.some(
      (v) =>
        v.id !== m.id &&
        v.date === m.date &&
        v.time === m.time &&
        (v.mentor === m.mentor || (v.members ?? [v.studentId]).some((id) => members.includes(id))),
    )
  )
    return false
  return save({
    meetings: [{ ...m, members }, ...state.meetings.filter((v) => v.id !== m.id)],
    notices: [
      ...members.map(
        (id) =>
          notify(
            id,
            `Встреча «${m.title}» · ${m.date.split('-').reverse().join('.')} в ${m.time}`,
            '/calendar?date=' + m.date,
          )[0],
      ),
      ...state.notices,
    ].slice(0, 200),
  })
}
export function tags(value: string) {
  return [
    ...new Set(
      value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
}
export function average(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / values.length
}
export function rating(id: string, base: number) {
  const rows = state.reviews.filter((r) => r.to === id)
  return rows.length ? average(rows.map((r) => average(r.stars))) : base
}

export function assigned() {
  const team = state.team.team
  const result = state.requests.flatMap((r) => {
    if (r.status !== 'accepted' || r.teamId) return []
    const entry = state.groups?.[r.id]
    const mentor = entry?.mentor ?? r.mentor
    const studentId = entry?.members[0] ?? r.studentId
    return mentor && (!entry || entry.members.length)
      ? [{ mentor, studentId, members: entry?.members ?? [studentId] }]
      : []
  })
  if (team?.curator && team.status === 'active') {
    const lead = team.leadId
    const mentor = curators.find((c) => personName(c.id) === team.curator)
    if (mentor && lead)
      result.unshift({
        mentor: mentor.id,
        studentId: lead,
        members: team.members.filter((m) => !m.invited).map((m) => m.id),
      })
  }
  return result
}
