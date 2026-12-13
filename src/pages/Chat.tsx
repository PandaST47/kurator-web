import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, Paperclip, Pin, SendHorizontal, Pencil, FileText, X, CheckCheck } from 'lucide-react'
import {
  actor,
  current,
  notify,
  personName,
  save,
  shortName,
  students,
  useWorkspace,
  type Message,
} from '@/api/mock/workspace'
import { curators } from '@/api/mock/data'
import { Avatar, personPath } from '@/components/ui/Person'
import { cn } from '@/lib/cn'

const keyOf = (m: Message, own: string) => (m.from === own ? m.to : m.to === own ? m.from : '')
const clock = (at: number) => new Date(at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
const valid = new Set(['admin', ...students.map((p) => p.id), ...curators.map((p) => p.id)])
export function Chat() {
  const [params] = useSearchParams()
  const s = useWorkspace()
  const [q, search] = useState('')
  const own = actor(s)
  const asked = params.get('with') || ''
  const ids = [
    ...new Set(
      s.messages
        .map((m) => keyOf(m, own))
        .filter(Boolean)
        .reverse(),
    ),
  ]
  const allowed =
    asked &&
    asked !== own &&
    valid.has(asked) &&
    (asked !== 'admin' || ids.includes('admin')) &&
    (s.role !== 'mentor' || asked.startsWith('s-') || asked === 'admin')
  const id = allowed ? asked : ids[0]
  if (id && !ids.includes(id)) ids.unshift(id)
  return (
    <main className="workspace !pb-5 sm:!pt-8">
      <div className="heading !mb-5">
        <h1>Чат</h1>
      </div>
      <div className="grid h-[calc(100dvh-195px)] min-h-[410px] grid-cols-1 overflow-hidden rounded-card border border-line md:grid-cols-[30%_1fr]">
        <aside className={cn('min-h-0 overflow-auto bg-card p-3', allowed && 'max-md:hidden')}>
          <div className="mb-3 p-1">
            <input
              type="search"
              placeholder="Найти диалог"
              aria-label="Найти диалог"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          {ids
            .filter((k) => personName(k).toLowerCase().includes(q.trim().toLowerCase()))
            .map((k) => {
              const m = s.messages.findLast((m) => keyOf(m, own) === k)
              return (
                <Link
                  key={k}
                  to={'/chat?with=' + k}
                  className={cn('flex items-center gap-3 rounded-2xl p-3 hover:bg-page', k === id && 'bg-header')}
                >
                  <Avatar id={k} />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate">{shortName(personName(k))}</strong>
                    <p className="subtle truncate">{m?.body || m?.attachment?.name || 'Новый диалог'}</p>
                  </div>
                </Link>
              )
            })}
          {!ids.length && <p className="p-3">Начните переписку из карточки собеседника.</p>}
        </aside>
        {id ? (
          <section className={cn('flex min-h-0 min-w-0 flex-col', !allowed && 'max-md:hidden')}>
            <Thread key={id} id={id} />
          </section>
        ) : (
          <div className="m-auto hidden text-ink-soft md:block">Выберите собеседника</div>
        )}
      </div>
    </main>
  )
}
function Thread({ id }: { id: string }) {
  const s = useWorkspace()
  const own = actor(s)
  const [body, set] = useState('')
  const [editing, edit] = useState('')
  const [error, fail] = useState('')
  const [file, attach] = useState<Message['attachment']>()
  const [busy, wait] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const history = s.messages.filter((m) => keyOf(m, own) === id)
  const pin = history.find((m) => m.pinned)
  useEffect(() => {
    const node = box.current
    if (node) node.scrollTop = node.scrollHeight
  }, [history.length])
  function send() {
    if (busy || (!body.trim() && !file)) return
    const text = body.trim()
    const all = current().messages
    const messages = editing
      ? all.map((m) => (m.from === own && m.id === editing ? { ...m, body: text, attachment: file, edited: true } : m))
      : [...all, { id: crypto.randomUUID(), body: text, from: own, to: id, at: new Date().getTime(), attachment: file }]
    if (
      save({ messages, notices: notify(id, editing ? 'Сообщение изменено' : 'Новое сообщение', '/chat?with=' + own) })
    ) {
      edit('')
      set('')
      attach(undefined)
      fail('')
      input.current?.focus()
    }
  }
  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-3 py-3 sm:px-6">
        <Link className="icon-action md:hidden" to="/chat" aria-label="К диалогам">
          <ArrowLeft />
        </Link>
        <Avatar id={id} />
        {id === 'admin' ? (
          <strong>Администратор</strong>
        ) : (
          <Link className="line-link" to={personPath(id)}>
            {shortName(personName(id))}
          </Link>
        )}
      </div>
      {pin && (
        <button
          className="flex min-w-0 items-center gap-3 bg-mint px-5 py-2 text-left text-sm"
          onClick={() => document.getElementById(pin.id)?.scrollIntoView({ block: 'center' })}
        >
          <Pin size={16} />
          <span className="truncate">{pin.body || pin.attachment?.name}</span>
        </button>
      )}
      <div ref={box} className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-5 sm:px-6" aria-live="polite">
        {!history.length && <p className="subtle m-auto text-center">Напишите первое сообщение</p>}
        {history.map((m, i) => {
          const mine = m.from === own
          return (
            <div key={m.id} id={m.id}>
              {(!i || new Date(m.at).toDateString() !== new Date(history[i - 1].at).toDateString()) && (
                <p className="subtle mb-4 text-center">
                  {new Date(m.at).toLocaleDateString('ru', { day: 'numeric', month: 'long' })}
                </p>
              )}
              <div className={cn('group flex items-center gap-1', mine && 'flex-row-reverse')}>
                <div
                  className={cn(
                    'max-w-[76%] rounded-card px-4 py-3',
                    mine ? 'rounded-br-sm bg-header' : 'rounded-bl-sm bg-card',
                  )}
                >
                  <p className="whitespace-pre-wrap">
                    {m.body.split(/(https?:\/\/[^\s]+)/g).map((piece, j) =>
                      /^https?:\/\//.test(piece) ? (
                        <a key={j} className="line-link underline" href={piece} target="_blank" rel="noreferrer">
                          {piece}
                        </a>
                      ) : (
                        piece
                      ),
                    )}
                  </p>
                  {m.attachment && (
                    <a className="line-link row" href={m.attachment.url} download={m.attachment.name}>
                      <FileText size={18} />
                      {m.attachment.name}
                    </a>
                  )}
                  <span className="mt-1 flex items-center justify-end gap-2 text-xs text-ink-soft">
                    {m.edited ? 'изменено ' : ''}
                    {clock(m.at)} {mine && <CheckCheck aria-label="Сохранено" size={15} />}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row">
                  <button
                    aria-label={m.pinned ? 'Открепить' : 'Закрепить'}
                    className="icon-action !size-9"
                    onClick={() =>
                      save({
                        messages: s.messages.map((v) =>
                          keyOf(v, own) === id ? { ...v, pinned: v.id === m.id && !m.pinned } : v,
                        ),
                      })
                    }
                  >
                    <Pin size={16} fill={m.pinned ? 'currentColor' : 'none'} />
                  </button>
                  {mine && (
                    <button
                      aria-label="Редактировать сообщение"
                      className="icon-action !size-9"
                      onClick={() => {
                        edit(m.id)
                        set(m.body)
                        attach(m.attachment)
                        input.current?.focus()
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {editing && (
        <div className="row justify-between px-4">
          Редактирование
          <button
            className="icon-action"
            aria-label="Отменить правку"
            onClick={() => {
              edit('')
              set('')
              attach(undefined)
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {file && (
        <button className="row px-4" onClick={() => attach(undefined)}>
          {file.name}
          <X size={16} />
        </button>
      )}
      {error && (
        <p className="px-4 text-danger-hover" role="alert">
          {error}
        </p>
      )}
      <form
        className="flex items-center gap-1 border-t border-line p-2 sm:gap-3 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <label className="icon-action cursor-pointer focus-within:ring">
          <Paperclip size={21} />
          <input
            type="file"
            className="sr-only"
            aria-label="Прикрепить файл"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              if (f.size > 1024 * 1024) {
                fail('Выберите файл до 1 МБ.')
                return
              }
              const reader = new FileReader()
              wait(true)
              fail('')
              reader.onload = () => attach({ name: f.name, url: String(reader.result) })
              reader.onerror = () => fail('Не удалось прочитать файл.')
              reader.onloadend = () => wait(false)
              reader.readAsDataURL(f)
            }}
          />
        </label>
        <input
          ref={input}
          aria-label="Сообщение"
          autoComplete="off"
          maxLength={4000}
          placeholder="Написать сообщение"
          value={body}
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="primary !size-11 shrink-0 !p-0"
          aria-label="Отправить"
          disabled={busy || (!body.trim() && !file)}
        >
          <SendHorizontal size={21} />
        </button>
      </form>
    </>
  )
}
