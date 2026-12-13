import { useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { UserPlus, X } from 'lucide-react'
import { curators } from '@/api/mock/data'
import { personName, students, useWorkspace, rating, save, type RequestRow } from '@/api/mock/workspace'
import { adminUpdateTeam } from '@/api/mock/server'
import { Person } from '@/components/ui/Person'
import { ReviewForm } from '@/features/student/ReviewForm'

export function Teams() {
  const s = useWorkspace()
  const client = useQueryClient()
  const admin = s.role === 'admin'
  const [q, search] = useState('')
  const [person, find] = useState('')
  const [mentor, lookup] = useState('')
  const team = s.team.team
  const rows = s.requests.filter(
    (r) => r.status === 'accepted' && !r.teamId && (admin || (s.groups?.[r.id]?.mentor ?? r.mentor) === s.mentor),
  )
  const currentTeam = team && (admin || team.curator === personName(s.mentor)) ? team : null
  const query = q.trim().toLowerCase()
  const match = (...v: string[]) => v.join(' ').toLowerCase().includes(query)
  const change = (memberId: string | null, mentorId?: string) => {
    adminUpdateTeam(memberId, mentorId)
    find('')
    lookup('')
    void client.invalidateQueries()
  }
  const found = rows.filter((r) => {
    const group = s.groups?.[r.id] ?? { members: [r.studentId], mentor: r.mentor }
    return match(
      ...group.members.map(personName),
      group.mentor ? personName(group.mentor) : '',
      r.studentId === 's-6' ? 'ML-старт' : 'Индивидуальный проект',
    )
  })
  const show =
    currentTeam &&
    match(
      currentTeam.name,
      currentTeam.project,
      currentTeam.curator || '',
      ...currentTeam.members.map((m) => personName(m.id)),
    )
  return (
    <main className="workspace">
      <div className="heading">
        <h1>{admin ? 'Составленные команды' : 'Мои студенты'}</h1>
        <div className="w-full sm:w-80">
          <input
            type="search"
            aria-label="Поиск команды"
            placeholder="Название команды или имя"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {show && currentTeam && (
          <article className="panel stack">
            <h2>{currentTeam.name}</h2>
            {currentTeam.teamprojectUrl ? (
              <a href={currentTeam.teamprojectUrl} className="line-link" target="_blank" rel="noreferrer">
                {currentTeam.project || 'Проект'} ↗
              </a>
            ) : (
              <p>{currentTeam.project}</p>
            )}
            <div className="rule">
              {currentTeam.members.map((m) => (
                <div key={m.id}>
                  <div className="row justify-between">
                    <Person
                      id={m.id}
                      caption={
                        (admin ? m.group + ' · ' : '') +
                        (m.id === currentTeam.leadId ? 'Тимлид' : m.role) +
                        ' · ★ ' +
                        rating(m.id, m.rating).toFixed(1)
                      }
                    />
                    {admin && (
                      <button
                        className="icon-action"
                        aria-label={'Убрать ' + personName(m.id)}
                        onClick={() => change(m.id)}
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                  {!admin && !m.invited && <ReviewForm id={m.id} />}
                </div>
              ))}
            </div>
            {admin && currentTeam.members.length < 5 && (
              <div>
                <label>
                  Добавить студента
                  <input
                    type="search"
                    placeholder="Поиск по ФИО"
                    value={person}
                    onChange={(e) => find(e.target.value)}
                  />
                </label>
                {person.trim() &&
                  students
                    .filter(
                      (p) =>
                        !currentTeam.members.some((m) => m.id === p.id) &&
                        personName(p.id).toLowerCase().includes(person.trim().toLowerCase()),
                    )
                    .map((p) => (
                      <button key={p.id} className="choice" onClick={() => change(p.id)}>
                        {personName(p.id)}
                        <UserPlus size={18} />
                      </button>
                    ))}
              </div>
            )}
            {admin && (
              <div>
                <label>
                  Куратор
                  <input
                    type="search"
                    placeholder={currentTeam.curator || 'Найти по ФИО'}
                    value={mentor}
                    onChange={(e) => lookup(e.target.value)}
                  />
                </label>
                {mentor.trim() &&
                  curators
                    .filter((c) => personName(c.id).toLowerCase().includes(mentor.toLowerCase().trim()))
                    .map((c) => (
                      <button className="choice" key={c.id} onClick={() => change(null, c.id)}>
                        {personName(c.id)}
                        <UserPlus size={18} />
                      </button>
                    ))}
                {currentTeam.curator && (
                  <button className="muted-action" onClick={() => change(null, '')}>
                    Открепить куратора
                  </button>
                )}
              </div>
            )}
          </article>
        )}
        {found.map((r) => (
          <AssignedTeam key={r.id} row={r} />
        ))}
        {!show && !found.length && <p className="panel">Подходящих команд нет</p>}
      </div>
    </main>
  )
}

function AssignedTeam({ row }: { row: RequestRow }) {
  const s = useWorkspace()
  const admin = s.role === 'admin'
  const group = s.groups?.[row.id] ?? { members: [row.studentId], mentor: row.mentor }
  const [query, search] = useState('')
  const [filter, find] = useState('')
  function update(members: string[], mentor: string) {
    if (!admin) return
    save({ groups: { ...s.groups, [row.id]: { members, mentor } } })
    search('')
    find('')
  }
  return (
    <article className="panel stack">
      <h2>
        {row.studentId === 's-6' ? 'ML-старт' : group.members.length > 1 ? 'Команда проекта' : 'Индивидуальный проект'}
      </h2>
      {group.members.map((id) => {
        const p = students.find((p) => p.id === id)!
        return (
          <div key={id}>
            <div className="row justify-between">
              <Person
                id={id}
                caption={(admin ? p.group + ' · ' : '') + p.role + ' · ★ ' + rating(id, p.rating).toFixed(1)}
              />
              {admin ? (
                <button
                  className="icon-action"
                  aria-label={'Убрать ' + personName(id)}
                  onClick={() =>
                    update(
                      group.members.filter((v) => v !== id),
                      group.mentor,
                    )
                  }
                >
                  <X size={18} />
                </button>
              ) : (
                <Link className="line-link" to={'/chat?with=' + id}>
                  Написать
                </Link>
              )}
            </div>
            {!admin && <ReviewForm id={id} />}
          </div>
        )
      })}
      {admin && (
        <>
          {group.mentor && (
            <div className="row justify-between">
              <Person id={group.mentor} caption="Куратор" />
              <button className="muted-action" onClick={() => update(group.members, '')}>
                Открепить
              </button>
            </div>
          )}
          <details>
            <summary className="cursor-pointer font-bold text-accent">Изменить состав</summary>
            <div className="stack mt-4">
              {group.members.length < 5 && (
                <div>
                  <label>
                    Добавить студента
                    <input placeholder="Поиск по ФИО" value={query} onChange={(e) => search(e.target.value)} />
                  </label>
                  {query.trim() &&
                    students
                      .filter(
                        (p) =>
                          !group.members.includes(p.id) &&
                          personName(p.id).toLowerCase().includes(query.trim().toLowerCase()),
                      )
                      .map((p) => (
                        <button
                          className="choice"
                          key={p.id}
                          onClick={() => update([...group.members, p.id], group.mentor)}
                        >
                          {personName(p.id)}
                          <UserPlus size={18} />
                        </button>
                      ))}
                </div>
              )}
              <div>
                <label>
                  Назначить куратора
                  <input placeholder="Поиск по ФИО" value={filter} onChange={(e) => find(e.target.value)} />
                </label>
                {filter.trim() &&
                  curators
                    .filter((c) => personName(c.id).toLowerCase().includes(filter.trim().toLowerCase()))
                    .map((c) => (
                      <button className="choice" key={c.id} onClick={() => update(group.members, c.id)}>
                        {personName(c.id)}
                        <UserPlus size={18} />
                      </button>
                    ))}
              </div>
            </div>
          </details>
        </>
      )}
    </article>
  )
}
