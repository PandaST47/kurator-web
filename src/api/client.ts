import {
  answerInvitation as answerInvitationOnServer,
  createTeam as createTeamOnServer,
  getCuratorProfile,
  getTeamState,
  leaveTeam as leaveTeamOnServer,
  markApplicationSent,
  queryCurators,
  queryFavorites,
  searchStudents,
  setFavorite,
  withdrawApplication,
} from './mock/server'
import { student } from './mock/data'
import type {
  CuratorCard,
  CuratorProfile,
  CuratorsPage,
  CuratorsQuery,
  FavoritesQuery,
  NewTeam,
  StudentProfile,
  StudentShort,
  Team,
  TeamState,
} from './types'

/*
  Слой API. Компоненты не знают, откуда приходят данные: когда появится бэкенд,
  внутри этих функций макетный сервер заменится на fetch, а сигнатуры останутся прежними.
*/

const NETWORK_DELAY_MS = 450

function delay<T>(getValue: () => T, ms = NETWORK_DELAY_MS) {
  return new Promise<T>((resolve, reject) =>
    setTimeout(() => {
      // Ошибки «сервера» приходят отклонённым промисом, как ответ 4xx от настоящего API
      try {
        resolve(getValue())
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)))
      }
    }, ms),
  )
}

export function fetchStudentProfile(): Promise<StudentProfile> {
  const { id, fullName, group, firstName, photo, coins, profileCompleteness } = student
  return delay(() => ({ id, fullName, group, firstName, photo, coins, profileCompleteness }), 150)
}

export function fetchCurators(query: CuratorsQuery, cursor: number): Promise<CuratorsPage> {
  return delay(() => queryCurators(query, cursor))
}

export function sendApplication(curatorId: string): Promise<void> {
  return delay(() => markApplicationSent(curatorId))
}

/** «Отмена» в окне «Заявка отправлена» отзывает заявку, пока куратор её не открыл */
export function cancelApplication(curatorId: string): Promise<void> {
  return delay(() => withdrawApplication(curatorId), 300)
}

export function updateFavorite(curatorId: string, favorite: boolean): Promise<void> {
  return delay(() => setFavorite(curatorId, favorite), 200)
}

export function fetchFavorites(query: FavoritesQuery): Promise<CuratorCard[]> {
  return delay(() => queryFavorites(query), 300)
}

export function fetchCuratorProfile(curatorId: string): Promise<CuratorProfile> {
  return delay(() => {
    const profile = getCuratorProfile(curatorId)
    if (!profile) throw new Error('Куратор не найден')
    return profile
  })
}

export function fetchTeamState(): Promise<TeamState> {
  return delay(() => structuredClone(getTeamState()), 300)
}

export function findStudents(search: string, excludeIds: string[]): Promise<StudentShort[]> {
  return delay(() => searchStudents(search, excludeIds), 200)
}

export function createTeam(input: NewTeam): Promise<Team> {
  return delay(() => createTeamOnServer(input))
}

export function answerInvitation(invitationId: string, accept: boolean): Promise<void> {
  return delay(() => answerInvitationOnServer(invitationId, accept), 350)
}

export function leaveTeam(): Promise<void> {
  return delay(() => leaveTeamOnServer(), 300)
}
