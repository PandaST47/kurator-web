import { describe, expect, it, beforeEach } from 'vitest'
import { activeRequest, current, decide, save, setMeeting, submit, withdraw, myId, firstName } from './workspace'
const base = structuredClone(current())
beforeEach(() => {
  save(structuredClone(base))
})
describe('Согласование и встречи', () => {
  it('скрывает фамилию и отчество независимо от пробелов', () => {
    expect(firstName('Иванов  Иван Иванович')).toBe('Иван')
    expect(firstName('Иванов')).toBe('Студент')
  })
  it('уведомляет каждого участника общей встречи', () => {
    save({ role: 'mentor', mentor: '1', groups: { 'trial-3': { members: ['s-6', myId], mentor: '1' } } })
    expect(
      setMeeting({
        id: 'group',
        mentor: '1',
        studentId: 's-6',
        date: '2027-05-15',
        time: '13:30',
        project: 'Спрос',
        link: '',
        title: 'Разбор',
      }),
    ).toBe(true)
    expect(current().meetings[0].members).toEqual(['s-6', myId])
    expect(
      current()
        .notices.filter((n) => n.title.includes('Разбор'))
        .map((n) => n.person),
    ).toEqual(['s-6', myId])
  })
  it('студент может отозвать заявку до решения, повторно отправить нельзя', () => {
    submit('1')
    expect(() => submit('1')).toThrow()
    withdraw('1')
    expect(activeRequest('1')).toBeUndefined()
  })
  it('не позволяет пропустить куратора или решить чужую заявку', () => {
    submit('1')
    const ids = [activeRequest('1')!.id]
    save({ role: 'admin' })
    decide(ids, true)
    save({ role: 'mentor', mentor: '2' })
    decide(ids, false)
    expect(activeRequest('1')?.status).toBe('sent')
    save({ mentor: '1' })
    decide(ids, true)
    expect(activeRequest('1')?.status).toBe('review')
    save({ role: 'student' })
    expect(() => withdraw('1')).toThrow()
    save({ role: 'admin' })
    decide(ids, true)
    expect(activeRequest('1')?.status).toBe('accepted')
    decide(ids, false)
    expect(activeRequest('1')?.status).toBe('accepted')
  })
  it('только назначенный куратор меняет общую встречу, время нельзя занять дважды', () => {
    const m = {
      id: 'a',
      mentor: '14',
      studentId: myId,
      title: 'Обсуждение',
      date: '2027-03-01',
      time: '11:00',
      project: 'Анализ',
      link: '',
    }
    expect(setMeeting(m)).toBe(false)
    save({ role: 'mentor', mentor: '1' })
    expect(setMeeting(m)).toBe(false)
    save({ mentor: '14' })
    expect(setMeeting(m)).toBe(true)
    expect(setMeeting({ ...m, id: 'b' })).toBe(false)
    expect(setMeeting({ ...m, time: '12:00' })).toBe(true)
    save({ role: 'student' })
    expect(
      current()
        .meetings.filter((v) => v.id === m.id)
        .map((v) => v.time),
    ).toEqual(['12:00'])
    expect(current().notices[0].person).toBe(myId)
  })
})
