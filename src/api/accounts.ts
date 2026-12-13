import { account, myId, type Details } from './mock/workspace'
interface Account {
  id: string
  email: string
  login: string
  hash: string
  salt: string
}
const store = 'kurator.accounts.v1'
const read = (): Account[] => JSON.parse(localStorage.getItem(store) || '[]')
const normalize = (v: string) => v.trim().toLowerCase()
export function strong(value: string) {
  return value.length >= 10 && /\p{L}/u.test(value) && /\d/.test(value)
}
async function hash(password: string, salt: string) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bytes = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 600000 },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
export async function enter(login: string, password: string, registration?: { email: string; info: Details }) {
  const list = read()
  const name = normalize(login)
  if (!name) throw Error('Введите логин')
  let user = list.find((u) => u.login === name || u.email === name)
  if (registration) {
    const email = normalize(registration.email)
    if (user || list.some((u) => u.email === email || u.login === email)) throw Error('Логин или почта уже заняты')
    if (!strong(password)) throw Error('Нужно минимум 10 символов, буквы и цифры')
    const salt = crypto.randomUUID()
    user = { id: crypto.randomUUID(), login: name, email, salt, hash: await hash(password, salt) }
    localStorage.setItem('kurator.first.' + user.id, JSON.stringify({ ...registration.info, email }))
    localStorage.setItem(store, JSON.stringify([...list, user]))
  } else if (!user || (await hash(password, user.salt)) !== user.hash) throw Error('Проверьте логин и пароль')
  sessionStorage.setItem('kurator.user', user.id)
  location.assign('/profile')
}
export async function changeAccount(id: string, email: string, old: string, password: string) {
  if (!account || id !== myId) return
  const list = read()
  const user = list.find((u) => u.id === account)
  if (!user) throw Error('Войдите снова')
  const address = normalize(email)
  if (address === user.email && !password) return
  if ((await hash(old, user.salt)) !== user.hash) throw Error('Введите действующий пароль')
  if (list.some((u) => u !== user && (u.email === address || u.login === address))) throw Error('Почта занята')
  if (password) {
    if (!strong(password)) throw Error('Нужно минимум 10 символов, буквы и цифры')
    user.salt = crypto.randomUUID()
    user.hash = await hash(password, user.salt)
  }
  user.email = address
  localStorage.setItem(store, JSON.stringify(list))
}
