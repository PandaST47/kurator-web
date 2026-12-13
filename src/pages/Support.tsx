import { useState } from 'react'
import { Bell, ChevronRight, Mail, MessageCircle } from 'lucide-react'
import { Link } from 'react-router'
import { actor, notify, save, useWorkspace } from '@/api/mock/workspace'
import { Person } from '@/components/ui/Person'
import { details } from '@/features/student/profiles'

const stamp = (at: number) =>
  new Date(at).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
export function Notifications() {
  const s = useWorkspace()
  const items = s.notices.filter((n) => n.person === actor(s)).sort((a, b) => b.at - a.at)
  return (
    <main className="workspace">
      <div className="heading">
        <h1>Уведомления</h1>
      </div>
      <section className="panel rule">
        {!items.length && <p>Новых событий пока нет</p>}
        {items.map((n, i) => (
          <Link className="flex items-center gap-4 hover:text-accent" to={n.to} key={i}>
            <span className="avatar">
              <Bell size={21} />
            </span>
            <div className="flex-1">
              <p className="subtle">{stamp(n.at)}</p>
              <strong>{n.title}</strong>
            </div>
            <ChevronRight />
          </Link>
        ))}
      </section>
    </main>
  )
}
export function Support() {
  const s = useWorkspace()
  const own = actor(s)
  const admin = s.role === 'admin'
  const [body, setBody] = useState('')
  const [contact, setContact] = useState(details(own).email)
  const tickets = s.tickets.filter((t) => admin || t.from === own)
  return (
    <main className="workspace">
      <div className="heading">
        <h1>{admin ? 'Обращения' : 'Помощь администратора'}</h1>
      </div>
      <div className={admin ? 'stack' : 'grid items-start gap-6 md:grid-cols-2'}>
        {!admin && (
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!body.trim() || !contact.trim()) return
              if (
                save({
                  tickets: [
                    { from: own, at: Date.now(), body: body.trim(), contact: contact.trim(), closed: false },
                    ...s.tickets,
                  ],
                })
              )
                setBody('')
            }}
          >
            <h2>Новое обращение</h2>
            <label>
              Что случилось?
              <textarea
                rows={5}
                required
                maxLength={2000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Например, нужна помощь с подбором команды"
              />
            </label>
            <label>
              Куда ответить
              <input required maxLength={180} value={contact} onChange={(e) => setContact(e.target.value)} />
            </label>
            <button className="primary self-start" disabled={!body.trim() || !contact.trim()}>
              Отправить обращение
            </button>
          </form>
        )}
        <div className="stack" aria-live="polite">
          {!tickets.length && <p className="panel">Обращений пока нет</p>}
          {tickets.map((t) => (
            <article className="panel stack" key={t.at}>
              <div className="row justify-between">
                {admin && <Person id={t.from} />}
                <time className="subtle">{stamp(t.at)}</time>
                <span className="pill">{t.closed ? 'Решено' : 'В работе'}</span>
              </div>
              <p className="whitespace-pre-wrap">{t.body}</p>
              <p className="subtle">{t.contact}</p>
              {admin && (
                <div className="row">
                  <a
                    className="secondary"
                    href={
                      'mailto:' +
                      encodeURIComponent(/^[^\s@]+@[^\s@]+$/.test(t.contact) ? t.contact : details(t.from).email)
                    }
                  >
                    <Mail size={18} />
                    На почту
                  </a>
                  <Link className="primary" to={'/chat?with=' + t.from}>
                    <MessageCircle size={18} />
                    Ответить в чате
                  </Link>
                  {!t.closed && (
                    <button
                      className="muted-action"
                      onClick={() =>
                        save({
                          tickets: s.tickets.map((v) => (v === t ? { ...v, closed: true } : v)),
                          notices: notify(t.from, 'Обращение закрыто', '/support'),
                        })
                      }
                    >
                      Закрыть обращение
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}
