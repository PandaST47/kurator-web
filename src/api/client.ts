import {
  answerInvitation as answerInvitationOnServer,
  completeProject as completeProjectOnServer,
  createTeam as createTeamOnServer,
  deleteTeam as deleteTeamOnServer,
  getCuratorProfile,
  getTeamState,
  storeTeam,
  inviteMember as inviteMemberOnServer,
  leaveTeam as leaveTeamOnServer,
  markApplicationSent,
  queryCurators,
  queryFavorites,
  rateMember as rateMemberOnServer,
  removeMember as removeMemberOnServer,
  searchStudents,
  setFavorite,
  transferLead as transferLeadOnServer,
  updateTeam as updateTeamOnServer,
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
  TeamDraft,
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

/*
  Любое изменение команды отвечает новым состоянием раздела целиком: клиенту не нужно
  собирать его из кусочков, а состав, тимлид и статус всегда согласованы между собой.
*/
function changeTeam(change: () => void, ms = NETWORK_DELAY_MS): Promise<TeamState> {
  return delay(() => {
    change()
    storeTeam()
    return structuredClone(getTeamState())
  }, ms)
}

export const createTeam = (input: NewTeam) => changeTeam(() => createTeamOnServer(input))
export const updateTeam = (input: TeamDraft) => changeTeam(() => updateTeamOnServer(input))
export const inviteMember = (studentId: string) => changeTeam(() => inviteMemberOnServer(studentId), 300)
export const removeMember = (studentId: string) => changeTeam(() => removeMemberOnServer(studentId), 300)
export const transferLead = (studentId: string) => changeTeam(() => transferLeadOnServer(studentId), 300)
export const completeProject = () => changeTeam(completeProjectOnServer)
export const rateMember = (studentId: string, score: number) =>
  changeTeam(() => rateMemberOnServer(studentId, score), 250)
export const deleteTeam = () => changeTeam(deleteTeamOnServer)
export const leaveTeam = () => changeTeam(leaveTeamOnServer, 300)
export const answerInvitation = (invitationId: string, accept: boolean) =>
  changeTeam(() => answerInvitationOnServer(invitationId, accept), 350)
