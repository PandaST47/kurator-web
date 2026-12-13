import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Pencil, Star, CalendarDays } from 'lucide-react'
import { curators, PROJECT_POOL } from '@/api/mock/data'
import { getCuratorProfile } from '@/api/mock/server'
import {
  account,
  actor,
  average,
  myId,
  personName,
  rating,
  save,
  students,
  tags,
  useWorkspace,
  type Details,
} from '@/api/mock/workspace'
import { changeAccount } from '@/api/accounts'
import { Avatar } from '@/components/ui/Person'
import { FavoriteStudent, Decision } from './Requests'
import { details, match } from '@/features/student/profiles'
import { ReviewForm, qualities } from '@/features/student/ReviewForm'
import { CompatibilityBadge } from '@/features/curators/CompatibilityBadge'
import { cn } from '@/lib/cn'

export function Profile() {
  const s = useWorkspace()
  const { studentId } = useParams()
  const id = studentId || actor(s)
  const peer = students.find((p) => p.id === id)
  const row = s.requests.find((r) => r.studentId === id && r.mentor === s.mentor)
  const supervised =
    (s.team.team?.curator === personName(s.mentor) && s.team.team.members.some((m) => m.id === id)) ||
    Object.values(s.groups ?? {}).some((g) => g.mentor === s.mentor && g.members.includes(id))
  if (studentId && (!peer || (s.role === 'mentor' && !row && !supervised)))
    return (
      <main className="workspace">
        <h1>Анкета недоступна</h1>
      </main>
    )
  return <ProfileBody id={id} key={id + '-' + s.role} />
}
function ProfileBody({ id }: { id: string }) {
  const s = useWorkspace()
  const own = actor(s) === id
  const info = details(id)
  const [edit, toggle] = useState(false)
  const [tab, setTab] = useState('Анкета')
  const peer = students.find((p) => p.id === id)
  const mentor = curators.find((c) => c.id === id)
  const profile = mentor ? getCuratorProfile(id) : null
  const incoming = s.requests.find((r) => r.studentId === id && r.mentor === s.mentor)
  const preview = peer && s.role === 'mentor'
  const score = preview ? match(id, s.mentor) : null
  const reviews = s.reviews.filter((r) => r.to === id)
  const team = s.team.team?.members.some((m) => m.id === id) ? s.team.team : null
  const projects =
    profile?.projects ??
    (account && id === myId
      ? []
      : PROJECT_POOL.slice(0, 5).map((title, i) => ({
          title,
          score: [92, 84, 75, 61, 51][i],
          url: 'https://teamproject.urfu.ru/',
        })))
  return (
    <main className="workspace">
      <div className="heading">
        <h1>{own ? 'Мой профиль' : 'Профиль студента'}</h1>
        {own ? (
          <button onClick={() => toggle(!edit)} className="secondary">
            <Pencil size={18} />
            {edit ? 'Отмена' : 'Редактировать'}
          </button>
        ) : (
          <Link className="line-link" to={'/chat?with=' + id}>
            Перейти в чат
          </Link>
        )}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,30%)_1fr]">
        <aside className="panel stack">
          <Avatar id={id} />
          <div>
            <h2>{personName(id)}</h2>
            {peer && !preview && (
              <p className="subtle mt-1">
                {peer.group} · {peer.role}
              </p>
            )}
            {mentor && (
              <p className="subtle">
                {mentor.position} · {mentor.company}
              </p>
            )}
            {(own || s.role === 'admin') && <p className="subtle mt-2">{info.email}</p>}
          </div>
          {id !== 'admin' && (
            <div className="row">
              <Star className="text-gold" size={20} fill="currentColor" />
              <strong>{rating(id, peer?.rating ?? mentor?.rating ?? 0).toFixed(1)}</strong>
              {preview && <FavoriteStudent id={id} />}
            </div>
          )}
          {score && <CompatibilityBadge forecast={score.score} />}
          {team && (
            <details>
              <summary className="cursor-pointer font-bold text-accent">{team.name} · состав</summary>
              {team.members.map((m) => (
                <p key={m.id} className="mt-2">
                  {personName(m.id)} · {m.role}
                </p>
              ))}
            </details>
          )}
          {preview && incoming && <Decision row={incoming} />}
          {own && id !== 'admin' && (
            <Link className="line-link row" to="/calendar">
              <CalendarDays size={19} />
              Календарь встреч
            </Link>
          )}
          {own && (
            <Link className="line-link" to="/login">
              {account ? 'Сменить аккаунт' : 'Вход и регистрация'}
            </Link>
          )}
          {!own &&
            peer &&
            ((s.role === 'student' && team && !team.members.find((m) => m.id === id)?.invited) ||
              (preview && incoming?.status === 'accepted')) && <ReviewForm id={id} />}
        </aside>
        {edit ? (
          <EditProfile id={id} initial={info} />
        ) : id === 'admin' ? (
          <section className="panel stack">
            <h2>Администрирование</h2>
            <Link className="line-link" to="/admin">
              Согласовать заявки
            </Link>
            <Link className="line-link" to="/teams">
              Управление командами
            </Link>
            <Link className="line-link" to="/support">
              Проверить обращения
            </Link>
          </section>
        ) : (
          <section className="stack">
            <div className="row">
              {['Анкета', 'История проектов', 'Отзывы и оценки'].map((v) => (
                <button key={v} className={tab === v ? 'primary' : 'muted-action'} onClick={() => setTab(v)}>
                  {v}
                </button>
              ))}
            </div>
            {tab === 'Анкета' && (
              <div className="panel stack">
                <h2>О себе</h2>
                <p>{info.about || 'Расскажите о себе и заполните анкету.'}</p>
                {[
                  ['Навыки', info.skills],
                  ['Интересы', info.interests],
                  ['Цели', info.goals],
                ].map(([label, value]) => (
                  <div key={label}>
                    <h3 className="mb-2">{label}</h3>
                    <div className="row">
                      {tags(value).map((v) => (
                        <span
                          className={cn('pill', score && !score.matched.includes(v) && 'bg-page text-ink-soft')}
                          key={v}
                        >
                          {v}
                        </span>
                      ))}
                      {!value && 'Не указаны'}
                    </div>
                  </div>
                ))}
                <p>Доступность · {info.hours} ч в неделю</p>
                <p>Опыт · {info.experience || 'Не указан'}</p>
                {mentor && <p>Менторство · {info.durations.join(', ')} мес.</p>}
              </div>
            )}
            {tab === 'История проектов' && (
              <div className="panel rule">
                <p>
                  Всего {projects.length} · Успешно {projects.filter((p) => p.score >= 60).length} · Зачёт{' '}
                  {projects.filter((p) => p.score >= 40 && p.score < 60).length} · Без зачёта{' '}
                  {projects.filter((p) => p.score < 40).length}
                </p>
                {projects.map((p) => (
                  <div key={p.title} className="row justify-between">
                    <a className="line-link" href={p.url} target="_blank" rel="noreferrer">
                      {p.title} ↗
                    </a>
                    <strong>{p.score} БРС</strong>
                  </div>
                ))}
              </div>
            )}
            {tab === 'Отзывы и оценки' && (
              <div className="panel rule">
                {reviews.length > 0 &&
                  qualities(id).map((label, i) => (
                    <div key={label} className="row justify-between">
                      {label}
                      <strong>★ {average(reviews.map((r) => r.stars[i])).toFixed(1)}</strong>
                    </div>
                  ))}
                {reviews.map((r) => (
                  <div key={r.at}>
                    <h3>
                      {personName(r.from)} · {average(r.stars).toFixed(1)}
                    </h3>
                    <p>{r.text}</p>
                  </div>
                ))}
                {profile?.reviews
                  .filter((r) => !reviews.some((v) => String(v.at) === r.id))
                  .map((r) => (
                    <div key={r.id}>
                      <h3>
                        {r.author} · {r.rating}
                      </h3>
                      <p>{r.text}</p>
                    </div>
                  ))}
                {!reviews.length && !profile?.reviews.length && <p>Отзывов пока нет</p>}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
function EditProfile({ initial, id }: { initial: Details; id: string }) {
  const s = useWorkspace()
  const [form, update] = useState(initial)
  const [error, fail] = useState('')
  const [busy, setBusy] = useState(false)
  function field(key: 'name' | 'email' | 'skills' | 'interests' | 'goals' | 'experience', label: string) {
    return (
      <label>
        {label}
        <input
          type={key === 'email' ? 'email' : 'text'}
          maxLength={key === 'name' ? 90 : 220}
          required={key === 'name' || key === 'email'}
          value={form[key]}
          onChange={(e) => update({ ...form, [key]: e.target.value })}
        />
      </label>
    )
  }
  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        if (!form.name.trim()) {
          fail('Укажите имя')
          return
        }
        setBusy(true)
        try {
          await changeAccount(id, form.email, String(data.get('old') || ''), String(data.get('new') || ''))
          if (save({ people: { ...s.people, [id]: { ...form, name: form.name.trim() } } })) location.reload()
        } catch (err) {
          fail((err as Error).message)
        } finally {
          setBusy(false)
        }
      }}
    >
      {field('name', 'Фамилия, имя, отчество')}
      {field('email', 'Почта')}
      {id !== 'admin' && (
        <>
          <label>
            О себе
            <textarea
              rows={3}
              maxLength={600}
              value={form.about}
              onChange={(e) => update({ ...form, about: e.target.value })}
            />
          </label>
          <p className="subtle">Разделяйте теги запятыми.</p>
          {field('skills', 'Навыки')}
          {field('interests', 'Интересы')}
          {field('goals', 'Цели')}
          {field('experience', 'Опыт')}
          <label>
            Часов в неделю
            <input
              required
              type="number"
              min={1}
              max={12}
              value={form.hours}
              onChange={(e) => update({ ...form, hours: Number(e.target.value) })}
            />
          </label>
          {id !== myId && (
            <div className="row">
              Месяцы менторства
              {[1, 3, 6, 12].map((n) => (
                <label key={n} className="!flex">
                  <input
                    type="checkbox"
                    checked={form.durations.includes(n)}
                    onChange={(e) =>
                      update({
                        ...form,
                        durations: e.target.checked ? [...form.durations, n] : form.durations.filter((x) => x !== n),
                      })
                    }
                  />
                  {n}
                </label>
              ))}
            </div>
          )}
        </>
      )}
      {account && id === myId && (
        <>
          <label>
            Текущий пароль для смены почты или пароля
            <input name="old" type="password" autoComplete="current-password" />
          </label>
          <label>
            Новый пароль
            <input name="new" type="password" autoComplete="new-password" />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="primary self-start">
        Сохранить изменения
      </button>
    </form>
  )
}
