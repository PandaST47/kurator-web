import { markApplicationSent, queryCurators, setFavorite, withdrawApplication } from './mock/server'
import { student } from './mock/data'
import type { CuratorsPage, CuratorsQuery, StudentProfile } from './types'

/*
  Слой API. Компоненты не знают, откуда приходят данные: когда появится бэкенд,
  внутри этих функций макетный сервер заменится на fetch, а сигнатуры останутся прежними.
*/

const NETWORK_DELAY_MS = 450

function delay<T>(getValue: () => T, ms = NETWORK_DELAY_MS) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(getValue()), ms))
}

export function fetchStudentProfile(): Promise<StudentProfile> {
  const { firstName, photo, coins, profileCompleteness } = student
  return delay(() => ({ firstName, photo, coins, profileCompleteness }), 150)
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
