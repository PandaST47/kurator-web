import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight, Clock3, Plus, Video, Pencil, MessageCircle } from 'lucide-react'
import {
  assigned,
  actor,
  dayKey,
  myId,
  personName,
  shortName,
  setMeeting,
  useWorkspace,
  type Meeting,
} from '@/api/mock/workspace'
import { cn } from '@/lib/cn'

const weeks = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const format = (value: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(value + 'T12:00').toLocaleDateString('ru', opts)
export function Calendar() {
  const s = useWorkspace()
  const [params] = useSearchParams()
  const today = dayKey(new Date())
  const date = params.get('date') ?? ''
  const [focus, select] = useState(/^\d{4}-\d\d-\d\d$/.test(date) && !isNaN(Date.parse(date)) ? date : today)
  const [edit, setEdit] = useState<Meeting | null>(null)
  const [error, setError] = useState('')
  const mentor = s.role === 'mentor'
  const owner = actor(s)
  const eligible = assigned().filter((r) => r.mentor === owner)
  const all = s.meetings
    .filter((m) => (mentor ? m.mentor === owner : (m.members ?? [m.studentId]).includes(owner)))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const events = all.filter((m) => m.date === focus)
  const [year, month] = focus.split('-').map(Number)
  const start = (new Date(year, month - 1, 1).getDay() + 6) % 7
  const days = new Date(year, month, 0).getDate()
  const change = (key: string) => {
    select(key)
    setEdit(null)
    setError('')
  }
  const project = (id: string) => (id === myId ? s.team.team?.project || 'Индивидуальный проект' : studentsProject(id))
  function create() {
    const id = eligible[0].studentId
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const proposed = focus <= today ? dayKey(tomorrow) : focus
    setEdit({
      id: crypto.randomUUID(),
      studentId: id,
      mentor: owner,
      date: proposed,
      time: '15:00',
      title: '',
      link: '',
      project: project(id),
    })
  }
  return (
    <main className="workspace">
      <div className="heading">
        <h1>Календарь встреч</h1>
        {mentor && (
          <button className="primary" disabled={!eligible.length} onClick={create}>
            <Plus size={19} />
            Назначить встречу
          </button>
        )}
      </div>
      {mentor && !eligible.length && (
        <p className="panel mb-6">Назначить встречу можно после согласования заявки администратором.</p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(330px,1fr)]">
        <div className="min-w-0">
          <div className="row mb-5 justify-between">
            <h2 className="first-letter:uppercase">{format(focus, { month: 'long', year: 'numeric' })}</h2>
            <div className="flex items-center">
              <button
                className="icon-action"
                aria-label="Предыдущий месяц"
                onClick={() => change(dayKey(new Date(year, month - 2, 1)))}
              >
                <ChevronLeft />
              </button>
              <button className="muted-action" onClick={() => change(today)}>
                Сегодня
              </button>
              <button
                aria-label="Следующий месяц"
                className="icon-action"
                onClick={() => change(dayKey(new Date(year, month, 1)))}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center sm:gap-2">
            {weeks.map((d) => (
              <span className="pb-2 text-sm text-ink-soft" key={d}>
                {d}
              </span>
            ))}
            {Array.from({ length: start + days }, (_, i) => {
              const day = i - start + 1
              if (day < 1) return <div key={i} />
              const k = dayKey(new Date(year, month - 1, day))
              const list = all.filter((m) => m.date === k)
              const on = k === focus
              return (
                <button
                  key={i}
                  aria-label={
                    format(k, { day: 'numeric', month: 'long' }) + (list.length ? ' · встреч ' + list.length : '')
                  }
                  aria-pressed={on}
                  className={cn(
                    'flex min-h-[52px] min-w-0 flex-col items-center gap-1 rounded-xl py-2 text-sm font-bold sm:min-h-20 sm:items-start sm:p-3 sm:text-lg',
                    on
                      ? 'bg-accent text-white'
                      : list.length
                        ? 'bg-header text-accent hover:bg-mint'
                        : 'bg-card hover:bg-header',
                    k === today && !on && 'ring-1 ring-accent',
                  )}
                  onClick={() => change(k)}
                >
                  {day}
                  {list.length > 0 && (
                    <>
                      <span className="size-1.5 rounded-full bg-current sm:hidden" />
                      <span className="hidden text-xs sm:block">
                        {list[0].time}
                        {list.length > 1 ? ' +' + (list.length - 1) : ''}
                      </span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </div>
        <aside className="panel stack">
          <h2 className="first-letter:uppercase">
            {format(focus, { weekday: 'long', day: 'numeric', month: 'long' })}
          </h2>
          {edit && mentor ? (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                if (!setMeeting({ ...edit, title: edit.title.trim(), project: edit.project.trim() })) {
                  setError('Проверьте поля и выберите свободное время.')
                  return
                }
                change(edit.date)
              }}
            >
              <label>
                Тема
                <input
                  required
                  maxLength={100}
                  placeholder="Разбор проекта"
                  value={edit.title}
                  onChange={(e) => setEdit({ ...edit, title: e.target.value })}
                />
              </label>
              <label>
                Команда / студент
                <select
                  value={edit.studentId}
                  onChange={(e) => setEdit({ ...edit, studentId: e.target.value, project: project(e.target.value) })}
                >
                  {eligible.map((r) => (
                    <option key={r.studentId} value={r.studentId}>
                      {r.studentId === myId && s.team.team ? s.team.team.name : personName(r.studentId)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Проект
                <input
                  required
                  maxLength={100}
                  value={edit.project}
                  onChange={(e) => setEdit({ ...edit, project: e.target.value })}
                />
              </label>
              <div className="grid gap-2 sm:grid-cols-[1.4fr_1fr]">
                <label>
                  Дата
                  <input
                    type="date"
                    required
                    value={edit.date}
                    onChange={(e) => setEdit({ ...edit, date: e.target.value })}
                  />
                </label>
                <label>
                  Время
                  <input
                    required
                    type="time"
                    value={edit.time}
                    onChange={(e) => setEdit({ ...edit, time: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Ссылка на встречу
                <input
                  type="url"
                  pattern="https?://.+"
                  placeholder="https://"
                  value={edit.link}
                  onChange={(e) => setEdit({ ...edit, link: e.target.value })}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <div className="row">
                <button className="primary">Сохранить</button>
                <button type="button" className="muted-action" onClick={() => change(focus)}>
                  Отмена
                </button>
              </div>
            </form>
          ) : (
            <div className="rule">
              {!events.length && <p className="subtle">На этот день встреч нет</p>}
              {events.map((m) => {
                const other = mentor ? m.studentId : m.mentor
                return (
                  <article className="stack" key={m.id}>
                    <div className="row justify-between">
                      <span className="pill">
                        <Clock3 size={16} />
                        {m.time}
                      </span>
                      {mentor && (
                        <button className="icon-action" aria-label="Изменить встречу" onClick={() => setEdit(m)}>
                          <Pencil size={18} />
                        </button>
                      )}
                    </div>
                    <div>
                      <h3>{m.title}</h3>
                      <p className="subtle">{m.project}</p>
                    </div>
                    <div className="row justify-between">
                      <Link className="line-link row" to={'/chat?with=' + other}>
                        <MessageCircle size={18} />
                        {shortName(personName(other))}
                      </Link>
                      {m.link && (
                        <a href={m.link} className="primary" target="_blank" rel="noreferrer">
                          <Video size={18} />
                          Подключиться
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </aside>
      </div>
      <section className="mt-10">
        <h2 className="mb-4">Ближайшие встречи</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {all
            .filter((m) => new Date(m.date + 'T' + m.time) >= new Date())
            .slice(0, 6)
            .map((m) => (
              <button
                className="panel text-left hover:bg-header"
                key={m.id}
                aria-label={'Открыть встречу · ' + m.title}
                onClick={() => {
                  change(m.date)
                  window.scrollTo({
                    top: 0,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                  })
                }}
              >
                <span className="subtle">
                  {format(m.date, { day: 'numeric', month: 'long' })} · {m.time}
                </span>
                <strong className="mt-1 block text-lg">{m.title}</strong>
              </button>
            ))}
          {!all.some((m) => new Date(m.date + 'T' + m.time) >= new Date()) && (
            <p className="subtle">Пока нет запланированных встреч</p>
          )}
        </div>
      </section>
    </main>
  )
}
function studentsProject(id: string) {
  return id === 's-6' ? 'Распознавание эмоций' : 'Проект студента'
}
