import ivanovPhoto from '@/assets/photos/ivanov.webp'
import studentPhoto from '@/assets/photos/student.webp'
import volkovaPhoto from '@/assets/photos/volkova.webp'
import type { MatchSection, MentorshipDuration, StudentProfile } from '@/api/types'

/*
  Тестовые анкеты для макетного сервера. Первые две карточки и студент взяты из макета Figma,
  остальные придуманы так, чтобы фильтры и сортировка давали осмысленный результат:
  при фильтрах по умолчанию (прогноз 75–100 %, 7–12 часов в неделю) находится 24 куратора, как в макете.
*/

export interface CuratorRecord {
  id: string
  fullName: string
  position: string
  company: string
  photo: string | null
  rating: number
  projects: { successful: number; total: number }
  /** Все теги анкеты; совпадения со студентом сервер считает сам */
  tags: string[]
  hoursPerWeek: number
  durations: MentorshipDuration[]
  experienceYears: number
  age: number
}

export interface StudentRecord extends StudentProfile {
  rating: number
  projects: { successful: number; total: number }
  tags: Record<MatchSection, string[]>
}

export const student: StudentRecord = {
  firstName: 'Анна',
  photo: studentPhoto,
  coins: 245,
  profileCompleteness: 0.7,
  rating: 4.8,
  projects: { successful: 8, total: 10 },
  tags: {
    skills: ['Python', 'SQL', 'Excel', 'Power BI'],
    interests: ['Нейросети', 'Аналитика данных', 'Консалтинг'],
    goals: ['ML-стажировка'],
  },
}

type Row = [
  fullName: string,
  position: string,
  company: string,
  rating: number,
  projects: [successful: number, total: number],
  tags: string[],
  hoursPerWeek: number,
  durations: MentorshipDuration[],
  experienceYears: number,
  age: number,
]

// Таблица читается построчно: одна анкета — одна строка, поэтому Prettier её не переносит
// prettier-ignore
const rows: Row[] = [
  ['Иванов Алексей Константинович', 'Senior Data Scientist', 'Яндекс', 4.9, [9, 10], ['Python', 'ML-стажировка', 'Нейросети', 'SQL', 'Аналитика данных', 'Power BI', 'Excel'], 10, [3, 6], 8, 34],
  ['Волкова Наталья Сергеевна', 'Финансовый директор', 'Сбер', 4.7, [12, 13], ['Excel', 'Консалтинг', 'Power BI', 'Аналитика данных', 'SQL', 'Python'], 8, [1, 3], 14, 41],
  ['Смирнова Екатерина Андреевна', 'Аналитик данных', 'Т-Банк', 4.8, [9, 10], ['SQL', 'Python', 'Power BI', 'Аналитика данных', 'Excel', 'Tableau'], 9, [3, 6], 5, 29],
  ['Кузнецов Дмитрий Олегович', 'ML-инженер', 'VK', 4.9, [10, 11], ['Python', 'Нейросети', 'ML-стажировка', 'PyTorch', 'SQL'], 7, [1, 3], 4, 27],
  ['Попова Анна Викторовна', 'Продуктовый аналитик', 'Ozon', 4.6, [8, 9], ['SQL', 'Аналитика данных', 'Excel', 'Python', 'A/B-тесты'], 12, [3], 3, 26],
  ['Соколов Игорь Павлович', 'Руководитель BI', 'Контур', 4.7, [7, 8], ['Power BI', 'SQL', 'Excel', 'Аналитика данных', 'Консалтинг'], 10, [6, 12], 11, 38],
  ['Лебедев Максим Игоревич', 'Data Engineer', 'Авито', 4.8, [9, 9], ['Python', 'SQL', 'Airflow', 'Аналитика данных'], 8, [1, 3, 6], 6, 31],
  ['Новикова Мария Дмитриевна', 'Консультант по стратегии', 'Яков и Партнёры', 4.5, [6, 7], ['Консалтинг', 'Excel', 'Power BI', 'Аналитика данных'], 7, [1], 7, 33],
  ['Морозов Артём Сергеевич', 'Team Lead ML', 'Сбер', 5, [11, 12], ['Нейросети', 'Python', 'ML-стажировка', 'Computer Vision'], 9, [6, 12], 9, 36],
  ['Фёдорова Ольга Николаевна', 'Финансовый аналитик', 'УБРиР', 4.6, [9, 10], ['Excel', 'Power BI', 'Консалтинг', 'SQL'], 11, [3, 6], 12, 44],
  ['Васильев Никита Андреевич', 'Backend-разработчик', 'Naumen', 4.8, [9, 10], ['Python', 'SQL', 'Django'], 10, [1, 3], 5, 28],
  ['Павлова Дарья Александровна', 'Руководитель аналитики', '2ГИС', 4.6, [8, 10], ['Аналитика данных', 'SQL', 'Python', 'Power BI', 'Excel'], 8, [3, 6, 12], 10, 37],
  ['Семёнов Кирилл Владимирович', 'Data Scientist', 'Касперский', 4.7, [8, 9], ['Python', 'Нейросети', 'SQL', 'ML-стажировка'], 12, [1, 3], 4, 27],
  ['Голубева Виктория Игоревна', 'BI-аналитик', 'Уральские авиалинии', 4.9, [10, 10], ['Power BI', 'Excel', 'SQL'], 7, [3], 6, 30],
  ['Виноградов Александр Евгеньевич', 'Технический директор', 'Точка', 4.5, [7, 9], ['Python', 'Нейросети', 'Консалтинг', 'ML-стажировка', 'SQL'], 9, [6, 12], 15, 42],
  ['Богданова Ксения Романовна', 'Аналитик рисков', 'Альфа-Банк', 4.8, [7, 8], ['Excel', 'Python', 'SQL', 'Аналитика данных'], 10, [1, 3], 5, 29],
  ['Козлов Роман Алексеевич', 'Менеджер продукта', 'Яндекс', 4.4, [5, 7], ['Аналитика данных', 'Консалтинг', 'A/B-тесты'], 8, [3], 6, 32],
  ['Орлова Елизавета Максимовна', 'ML-исследователь', 'AIRI', 4.9, [6, 6], ['Нейросети', 'Python', 'ML-стажировка'], 7, [3, 6], 3, 26],
  ['Андреев Павел Николаевич', 'Руководитель отдела данных', 'МТС', 4.4, [8, 10], ['SQL', 'Python', 'Аналитика данных', 'Power BI', 'Excel', 'Нейросети'], 11, [6, 12], 13, 45],
  ['Макарова Алина Олеговна', 'Аналитик', 'Росатом', 4.6, [9, 11], ['Excel', 'SQL', 'Power BI'], 9, [1, 3], 4, 28],
  ['Никитин Георгий Денисович', 'Аналитик данных', 'Skyeng', 4.5, [9, 10], ['SQL', 'Python', 'Аналитика данных', 'Excel'], 12, [1, 3], 2, 24],
  ['Захарова Полина Ильинична', 'Senior BI Developer', 'Т-Банк', 4.7, [9, 11], ['Power BI', 'SQL', 'Excel', 'Аналитика данных', 'Python'], 8, [3, 6], 7, 31],
  ['Зайцев Михаил Юрьевич', 'Консультант по ERP', 'Сбер', 4.7, [6, 8], ['Консалтинг', 'Excel', '1С'], 10, [1], 9, 39],
  ['Соловьёва Татьяна Петровна', 'Преподаватель машинного обучения', 'УрФУ', 4.9, [12, 14], ['Python', 'Нейросети', 'ML-стажировка', 'Аналитика данных'], 7, [6, 12], 18, 52],
  ['Борисов Евгений Валерьевич', 'Аналитик данных', 'Ozon', 4.6, [10, 11], ['SQL', 'Python', 'Excel', 'A/B-тесты', 'Аналитика данных'], 9, [1, 3, 6], 3, 25],
  ['Яковлева Софья Артёмовна', 'Data Scientist', 'Альфа-Банк', 4.6, [8, 10], ['Python', 'SQL', 'Нейросети', 'ML-стажировка', 'Аналитика данных'], 11, [3, 6], 5, 29],
  ['Григорьев Владислав Олегович', 'Руководитель ML', 'Контур', 4.7, [9, 10], ['Нейросети', 'ML-стажировка', 'Python', 'SQL'], 8, [6], 10, 35],
  ['Романова Алёна Сергеевна', 'Финансовый консультант', 'Технологии Доверия', 4.3, [6, 9], ['Консалтинг', 'Excel', 'Power BI', 'Аналитика данных'], 9, [1, 3], 6, 30],
  ['Степанов Олег Игоревич', 'Аналитик', 'Ростелеком', 4.5, [7, 10], ['SQL', 'Excel', 'Visio'], 10, [1], 8, 40],
  ['Тимофеева Ирина Вадимовна', 'Head of Data', 'Lamoda', 4.5, [9, 11], ['Аналитика данных', 'SQL', 'Python', 'Power BI', 'Нейросети', 'Excel'], 12, [6, 12], 12, 39],
  ['Ершова Вероника Андреевна', 'Аналитик данных', 'Сбер', 4.7, [9, 10], ['SQL', 'Python', 'Excel', 'Power BI'], 4, [1, 3], 4, 27],
  ['Куликов Станислав Борисович', 'Principal Data Scientist', 'Яндекс', 4.8, [10, 12], ['Python', 'Нейросети', 'ML-стажировка', 'SQL', 'Аналитика данных'], 3, [6, 12], 16, 43],
  ['Широкова Людмила Геннадьевна', 'Партнёр по консалтингу', 'Б1', 4.9, [13, 15], ['Консалтинг', 'Excel', 'Power BI', 'Аналитика данных'], 5, [3], 20, 51],
  ['Медведев Тимур Ринатович', 'MLOps-инженер', 'Selectel', 4.6, [8, 8], ['Python', 'SQL', 'Нейросети'], 6, [1, 3], 5, 30],
]

const photos: Record<string, string> = {
  'Иванов Алексей Константинович': ivanovPhoto,
  'Волкова Наталья Сергеевна': volkovaPhoto,
}

export const curators: CuratorRecord[] = rows.map(
  (
    [fullName, position, company, rating, [successful, total], tags, hoursPerWeek, durations, experienceYears, age],
    index,
  ) => ({
    id: String(index + 1),
    fullName,
    position,
    company,
    photo: photos[fullName] ?? null,
    rating,
    projects: { successful, total },
    tags,
    hoursPerWeek,
    durations,
    experienceYears,
    age,
  }),
)

/** Состояние, которое в настоящем API живёт в базе: заявки и избранное студента */
export const initialApplications = new Set(['2'])
export const initialFavorites = new Set(['2'])
