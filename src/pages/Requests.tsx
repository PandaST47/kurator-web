import { plural } from '@/lib/format'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowDownUp, Heart, MessageCircle, Check, ChevronRight } from 'lucide-react'
import { curators } from '@/api/mock/data'
import {
  actor,
  decide,
  myId,
  personName,
  rating,
  save,
  shortName,
  students,
  useWorkspace,
  withdraw,
  type RequestRow,
} from '@/api/mock/workspace'
import { STATUS_LABELS } from '@/features/curators/StatusTag'
import { Person } from '@/components/ui/Person'
import { match } from '@/features/student/profiles'
import type { ApplicationStatus } from '@/api/types'

const date = (at: number) => new Date(at).toLocaleDateString('ru', { day: 'numeric', month: 'short' })
const percent = (r: RequestRow) => match(r.studentId, r.mentor).score.percent
const statusColors = {
  sent: 'bg-page text-ink-soft',
  review: 'bg-gold/25 text-forest',
  accepted: 'bg-header text-accent',
  rejected: 'bg-danger/10 text-danger-hover',
}
function Stage({ row }: { row: RequestRow }) {
  return (
    <span className={`rounded-full px-4 py-2 text-sm font-bold ${statusColors[row.status]}`}>
      {STATUS_LABELS[row.status]}
    </span>
  )
}
function Empty() {
  return <p className="panel text-center text-ink-soft">Заявок пока нет</p>
}
export function Applications() {
  const s = useWorkspace()
  const [tab, filter] = useState<ApplicationStatus | ''>('')
  const rows = s.requests.filter((r) => r.studentId === myId)
  const visible = rows.filter((r) => !tab || r.status === tab)
  const client = useQueryClient()
  return (
    <main className="workspace">
      <div className="heading">
        <h1>Мои заявки</h1>
        <Link className="line-link row" to="/">
          Подобрать куратора <ChevronRight size={17} />
        </Link>
      </div>
      <div className="row mb-7">
        {(['', 'sent', 'review', 'accepted', 'rejected'] as const).map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            className={tab === t ? 'primary' : 'muted-action'}
            onClick={() => filter(t)}
          >
            {t ? STATUS_LABELS[t] : 'Все'} · {rows.filter((r) => !t || r.status === t).length}
          </button>
        ))}
      </div>
      <div className="stack">
        {visible.length === 0 && <Empty />}
        {visible.map((r) => {
          const m = curators.find((c) => c.id === r.mentor)!
          return (
            <article className="panel grid items-center gap-4 lg:grid-cols-[1.45fr_0.65fr_1fr_270px]" key={r.id}>
              <Person id={r.mentor} caption={m.position + ' · ' + m.company} />
              <div>
                <p className="text-xl font-bold text-accent">{percent(r)}%</p>
                <p className="subtle">Совместимость</p>
              </div>
              <div className="row">
                <Stage row={r} />
                <time className="subtle">{date(r.at)}</time>
              </div>
              <div className="row justify-end">
                {r.status === 'sent' && (
                  <button
                    className="muted-action"
                    onClick={() => {
                      withdraw(r.mentor)
                      void client.invalidateQueries()
                    }}
                  >
                    Отозвать
                  </button>
                )}
                <Link className="secondary" to={'/chat?with=' + r.mentor}>
                  <MessageCircle size={18} />
                  Написать
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </main>
  )
}
export function FavoriteStudent({ id }: { id: string }) {
  const s = useWorkspace()
  const key = actor(s) + '/' + id
  const on = s.saved.includes(key)
  return (
    <button
      className={`icon-action ${on ? 'text-like' : ''}`}
      aria-label={on ? 'Убрать из избранного' : 'Добавить в избранное'}
      aria-pressed={on}
      onClick={() => save({ saved: on ? s.saved.filter((k) => k !== key) : [...s.saved, key] })}
    >
      <Heart size={21} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Decision({ row }: { row: RequestRow }) {
  const s = useWorkspace()
  const client = useQueryClient()
  const enabled = s.role === 'mentor' ? row.status === 'sent' : s.role === 'admin' && row.status === 'review'
  function change(yes: boolean) {
    decide([row.id], yes)
    void client.invalidateQueries()
  }
  if (!enabled) return <Stage row={row} />
  return (
    <div className="row">
      <button className="primary" onClick={() => change(true)}>
        <Check size={17} />
        {s.role === 'mentor' ? 'Принять заявку' : 'Одобрить'}
      </button>
      <button className="muted-action text-danger-hover" onClick={() => change(false)}>
        Отклонить
      </button>
    </div>
  )
}
export function Mentor({ saved = false }: { saved?: boolean }) {
  const s = useWorkspace()
  const nav = useNavigate()
  const [sort, setSort] = useState(false)
  const [only, setOnly] = useState('')
  const [search, setSearch] = useState('')
  const [minimum, setMinimum] = useState(0)
  const rows = s.requests
    .filter(
      (r) =>
        r.mentor === s.mentor &&
        (!saved || s.saved.includes(r.mentor + '/' + r.studentId)) &&
        (!only || r.status === only) &&
        percent(r) >= minimum &&
        (personName(r.studentId) + ' ' + match(r.studentId, r.mentor).matched.join(' '))
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
    )
    .sort((a, b) => (sort ? 1 : -1) * (percent(a) - percent(b)))
  const [expanded, expand] = useState(false)
  const total = s.requests.filter((r) => r.mentor === s.mentor && r.status === 'sent').length
  const next = s.meetings
    .filter((m) => m.mentor === s.mentor && new Date(m.date + 'T' + m.time) >= new Date())
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
  return (
    <main className="workspace">
      <div className="heading">
        <h1>{saved ? 'Избранные студенты' : 'Заявки студентов'}</h1>
        <label>
          Кабинет куратора
          <select aria-label="Кабинет куратора" value={s.mentor} onChange={(e) => save({ mentor: e.target.value })}>
            {curators.map((c) => (
              <option key={c.id} value={c.id}>
                {shortName(personName(c.id))}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!saved && (
        <div className="panel row mb-7 justify-between">
          <div>
            <h2>
              {total} {plural(total, ['новая заявка', 'новые заявки', 'новых заявок'])}
            </h2>
            <p className="subtle">
              Одобрено заявок · {s.requests.filter((r) => r.mentor === s.mentor && r.status === 'accepted').length}
            </p>
          </div>
          <Link className="line-link" to="/calendar">
            {next
              ? next.title + ' · ' + next.date.split('-').reverse().join('.') + ' в ' + next.time
              : 'Открыть календарь →'}
          </Link>
          <Link className="secondary" to="/profile">
            Отзывы и рейтинг
          </Link>
        </div>
      )}
      <button className="secondary mb-4 sm:hidden" aria-expanded={expanded} onClick={() => expand(!expanded)}>
        Фильтры и поиск
      </button>
      <div
        className={`mb-6 items-end gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-[1fr_1fr_170px_auto] ${expanded ? 'grid' : 'hidden'}`}
      >
        <label>
          Поиск
          <input type="search" placeholder="Имя или навык" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label>
          Статус
          <select value={only} onChange={(e) => setOnly(e.target.value)}>
            <option value="">Все заявки</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {key === 'sent' ? 'Новые' : label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Прогноз от, %
          <input type="number" min={0} max={100} value={minimum} onChange={(e) => setMinimum(Number(e.target.value))} />
        </label>
        <button className="muted-action" onClick={() => setSort(!sort)}>
          <ArrowDownUp size={18} />
          {sort ? 'По возрастанию' : 'По убыванию'}
        </button>
      </div>
      {!rows.length && <Empty />}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const peer = students.find((p) => p.id === r.studentId)!
          return (
            <article
              className="panel stack"
              key={r.id}
              onDoubleClick={(e) => {
                if (!(e.target as HTMLElement).closest('button,a')) void nav('/students/' + r.studentId)
              }}
            >
              <div className="row justify-between">
                <Person id={peer.id} caption={'★ ' + rating(peer.id, peer.rating).toFixed(1) + ' · ' + date(r.at)} />
                <FavoriteStudent id={peer.id} />
              </div>
              <div>
                <div className="row mb-2 justify-between">
                  <span className="subtle">Совместимость</span>
                  <strong className="text-xl text-accent">{percent(r)}%</strong>
                </div>
                <div className="h-1.5 rounded-full bg-line">
                  <div className="h-full rounded-full bg-accent" style={{ width: percent(r) + '%' }} />
                </div>
              </div>
              <div className="row mb-auto">
                {match(peer.id, r.mentor)
                  .matched.slice(0, 4)
                  .map((t) => (
                    <span className="pill" key={t}>
                      {t}
                    </span>
                  ))}
              </div>
              <div className="row justify-between">
                <Decision row={r} />
                <Link className="icon-action" aria-label={'Чат · ' + personName(peer.id)} to={'/chat?with=' + peer.id}>
                  <MessageCircle size={21} />
                </Link>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
export function Admin() {
  const s = useWorkspace()
  const client = useQueryClient()
  const [hide, toggle] = useState(false)
  const [limit, setLimit] = useState(80)
  const [old, setOld] = useState(false)
  const rows = s.requests
    .filter((r) => r.status === 'review' || (r.reviewed && (!hide || r.status !== 'accepted')))
    .sort((a, b) => (old ? 1 : -1) * (a.at - b.at))
  const batch = rows.filter((r) => r.status === 'review' && percent(r) > limit)
  return (
    <main className="workspace">
      <div className="heading">
        <h1>Согласование заявок</h1>
        <button className="muted-action" onClick={() => setOld(!old)}>
          <ArrowDownUp size={18} />
          {old ? 'Сначала старые' : 'Сначала новые'}
        </button>
      </div>
      <div className="panel row mb-7 justify-between">
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault()
            decide(
              batch.map((r) => r.id),
              true,
            )
            void client.invalidateQueries()
          }}
        >
          <span>Совместимость выше</span>
          <div className="w-24">
            <input
              required
              type="number"
              aria-label="Порог совместимости"
              min="0"
              max="100"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
          </div>
          %
          <button disabled={!batch.length} className="primary">
            Одобрить все ({batch.length})
          </button>
        </form>
        <label className="!flex items-center">
          <input type="checkbox" checked={hide} onChange={() => toggle(!hide)} />
          Скрыть одобренные
        </label>
      </div>
      <div className="rule">
        <div className="hidden grid-cols-[1fr_1fr_110px_280px] gap-4 text-sm text-ink-soft lg:grid">
          <span>Студент</span>
          <span>Куратор</span>
          <span>Прогноз</span>
          <span>Решение</span>
        </div>
        {!rows.length && <Empty />}
        {rows.map((r) => (
          <article className="grid items-center gap-4 lg:grid-cols-[1fr_1fr_110px_280px]" key={r.id}>
            <div>
              <p className="subtle lg:hidden">Студент</p>
              <Person id={r.studentId} caption={date(r.at)} />
            </div>
            <div>
              <p className="subtle lg:hidden">Куратор</p>
              <Person id={r.mentor} />
            </div>
            <strong className="text-xl text-accent">
              <span className="subtle lg:hidden">Совместимость </span>
              {percent(r)}%
            </strong>
            <div>
              <Decision row={r} />
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
