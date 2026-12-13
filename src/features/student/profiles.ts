import { student, curators, profileExtras } from '@/api/mock/data'
import { current, students, personName, myId, rating, tags, type Details } from '@/api/mock/workspace'
import { calculateForecast } from '@/lib/forecast'
import { getCuratorProfile } from '@/api/mock/server'

export function details(id: string): Details {
  const user = current().people[id]
  if (user) return user
  const mentor = curators.find((c) => c.id === id)
  const peer = students.find((p) => p.id === id)
  const isMe = id === myId
  const def = mentor ? profileExtras[id] : null
  return {
    name: personName(id),
    email: id === 'admin' ? 'admin@example.org' : `user-${id}@example.org`,
    about:
      def?.about ??
      (mentor
        ? (getCuratorProfile(id)?.about ?? '')
        : isMe
          ? 'Работаю с данными и изучаю машинное обучение. Хочу собрать модель, проверить её на реальных задачах и подготовить проект к защите.'
          : peer
            ? peer.role + '. Интересуюсь командной разработкой и анализом данных.'
            : ''),
    skills: (mentor
      ? mentor.tags
      : isMe
        ? student.tags.skills
        : peer?.role.includes('дизайнер')
          ? ['Figma', 'Прототипирование']
          : ['Python', 'SQL', 'Аналитика данных']
    ).join(', '),
    goals: mentor ? '' : isMe ? student.tags.goals.join(', ') : 'Защита проекта',
    interests: mentor ? '' : isMe ? student.tags.interests.join(', ') : 'Нейросети, Аналитика данных',
    hours: mentor?.hoursPerWeek ?? 8,
    experience: mentor ? mentor.experienceYears + ' лет' : '1–2 года',
    durations: mentor?.durations ?? [],
  }
}
export function match(studentId: string, mentorId: string) {
  const mentor = curators.find((c) => c.id === mentorId)!
  const peer = students.find((p) => p.id === studentId)!
  const d = details(studentId)
  const all = tags([d.skills, d.goals, d.interests].join(','))
  const matched = all.filter((tag) => mentor.tags.includes(tag))
  const score = calculateForecast({
    matchedTags: matched.length,
    totalTags: all.length,
    curatorRating: rating(mentorId, mentor.rating),
    studentRating: rating(studentId, peer.rating),
    curatorProjects: mentor.projects,
    studentProjects: studentId === myId ? student.projects : { total: 5, successful: 4 },
  })
  return { matched, score }
}
