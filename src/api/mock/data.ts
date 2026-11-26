import belovaPhoto from '@/assets/photos/belova.webp'
import ivanovPortrait from '@/assets/photos/ivanov-full.webp'
import ivanovPhoto from '@/assets/photos/ivanov.webp'
import konstantinPhoto from '@/assets/photos/konstantin.webp'
import petrovPhoto from '@/assets/photos/petrov.webp'
import sidorenkoPhoto from '@/assets/photos/sidorenko.webp'
import studentPhoto from '@/assets/photos/student.webp'
import volkovaPortrait from '@/assets/photos/volkova-full.webp'
import volkovaPhoto from '@/assets/photos/volkova.webp'
import type {
  ApplicationStatus,
  CuratorProject,
  CuratorReview,
  MatchSection,
  MentorshipDuration,
  ProfileTag,
  StudentProfile,
  TeamInvitation,
} from '@/api/types'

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
  id: 's-0',
  fullName: 'Белова Анна Сергеевна',
  group: 'РИ-430900',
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

/** Те же фото из макета, обрезанные по вертикали 3 : 4 для полной карточки */
export const portraits: Record<string, string> = {
  '1': ivanovPortrait,
  '2': volkovaPortrait,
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

/** Отсчёт «сколько времени назад» для тестовых дат — от момента запуска клиента */
const HOUR = 3_600_000
const DAY = 24 * HOUR
const ago = (ms: number) => new Date(Date.now() - ms).toISOString()

/**
 * Состояние, которое в настоящем API живёт в базе: заявки студента со статусами и избранное с датой добавления.
 * Волкова — как на главной из макета (заявка отправлена, в избранном), остальные заполняют экран «Избранное».
 */
export const initialApplications = new Map<string, ApplicationStatus>([
  ['2', 'sent'],
  ['9', 'review'],
  ['14', 'accepted'],
  ['18', 'rejected'],
])
export const initialFavorites = new Map<string, string>([
  ['2', ago(3 * DAY)],
  ['9', ago(6 * DAY)],
  ['14', ago(12 * DAY)],
  ['18', ago(1 * DAY)],
  ['3', ago(2 * HOUR)],
])

/* ——— Полная карточка ——— */

export interface ProfileExtras {
  about: string
  reviewsCount: number
  sections: { skills: ProfileTag[]; goals: ProfileTag[]; interests: ProfileTag[] }
  projects: CuratorProject[]
  reviews: CuratorReview[]
}

const tags = (matched: string[], rest: string[]): ProfileTag[] => [
  ...matched.map((name) => ({ name, matched: true })),
  ...rest.map((name) => ({ name, matched: false })),
]

const TEAMPROJECT = 'https://teamproject.urfu.ru/'

// prettier-ignore
const ivanovProjects: [string, number][] = [
  ['Система распознавания эмоций', 98], ['Чат-бот для деканата', 92], ['NLP-анализ отзывов', 85],
  ['Рекомендательная система для библиотеки', 88], ['Классификатор медицинских изображений', 78],
  ['Оптимизация нейросетей', 95], ['Прогнозирование успеваемости студентов', 67], ['Генеративная модель для арта', 89],
  ['Анализ социальных сетей', 74], ['ML-пайплайн для e-commerce', 82],
]

/** Карточка Иванова — слово в слово из трёх фреймов «Полная карточка куратора» */
export const profileExtras: Record<string, ProfileExtras> = {
  '1': {
    about:
      'Senior Data Scientist в Яндексе, 7 лет в области машинного обучения. Специализируюсь на компьютерном зрении и NLP. Помогаю студентам создавать сильные проекты для портфолио, которые не стыдно показать на собеседовании. Разбираем теорию, пишем код, доводим идеи до рабочих прототипов. Знаю, как набрать максимум баллов БРС, правильно оформить и защитить проект.',
    reviewsCount: 47,
    sections: {
      skills: tags(
        ['Python', 'Machine Learning', 'Neural Networks'],
        ['Computer Vision', 'NLP', 'SQL', 'Docker', 'PyTorch', 'TensorFlow'],
      ),
      goals: tags(
        ['ML-стажировка', 'Развитие soft skills'],
        ['Карьера в Data Science', 'Помощь с резюме', 'Подготовка к собеседованию'],
      ),
      interests: tags(['Data Science', 'AI', 'Стартапы', 'Книги'], ['Горные лыжи', 'Путешествия']),
    },
    projects: ivanovProjects.map(([title, score]) => ({ title, score, url: TEAMPROJECT })),
    reviews: [
      {
        id: 'r1',
        author: 'Мария К.',
        rating: 5,
        createdAt: ago(62 * DAY),
        text: 'Алексей помог мне с проектом! Мы довели модель до 95% точности, и комиссия поставила 95 баллов БРС. Отдельное спасибо за помощь с оформлением в Тимпроджекте и подготовку к защите. Очень структурированный подход!',
      },
      {
        id: 'r2',
        author: 'Дмитрий П.',
        rating: 4.5,
        createdAt: ago(122 * DAY),
        text: 'Готовились к хакатону всей командой. Алексей подсказал, как правильно разбить задачи и какую архитектуру выбрать, чтобы успеть за 48 часов. Взяли призовое место! Единственное — иногда сложно было поймать его между парами.',
      },
      {
        id: 'r3',
        author: 'Анна С.',
        rating: 5,
        createdAt: ago(183 * DAY),
        text: 'Сначала боялась идти к нему на проект, думала, будет слишком сложно. Но он всё объяснил на пальцах, помог разобраться с PyTorch. Сдала проект на 90 баллов, теперь хочу к нему на следующий.',
      },
      {
        id: 'r4',
        author: 'Егор Л.',
        rating: 4.5,
        createdAt: ago(240 * DAY),
        text: 'Четыре созвона за семестр, на каждом — разбор кода и план до следующей встречи. Без него бы не уложились в сроки.',
      },
      {
        id: 'r5',
        author: 'Ксения В.',
        rating: 5,
        createdAt: ago(300 * DAY),
        text: 'Объясняет спокойно и по делу. Помог выбрать тему и собрать датасет, а не просто проверил готовое.',
      },
    ],
  },
}

/** Темы проектов и отзывы для остальных анкет — чтобы любая карточка открывалась не пустой */
// prettier-ignore
export const PROJECT_POOL = [
  'Дашборд продаж для малого бизнеса', 'Прогноз оттока клиентов', 'Анализ отзывов маркетплейса', 'Скоринг заявок на кредит',
  'Чат-бот для приёмной комиссии', 'Учёт оборудования лаборатории', 'Классификатор обращений в поддержку',
  'BI-отчётность для деканата', 'Модель спроса для кофейни', 'Оптимизация маршрутов доставки', 'Парсер вакансий',
  'Рекомендации курсов для студентов',
]

// prettier-ignore
export const REVIEW_POOL: Omit<CuratorReview, 'id' | 'createdAt'>[] = [
  { author: 'Полина Р.', rating: 5, text: 'Чёткий план на семестр и быстрые ответы в чате. Защитились на 91 балл.' },
  { author: 'Артём Г.', rating: 4.5, text: 'Помог разобраться с данными и не дал утонуть в лишних фичах. Иногда переносил встречи, но всегда предупреждал.' },
  { author: 'Вера Н.', rating: 5, text: 'Лучший куратор за три года: объясняет, а не делает за тебя. Проект взяли в портфолио.' },
  { author: 'Илья Ш.', rating: 4, text: 'Хорошо подсказал по архитектуре, с презентацией к защите разбирались сами.' },
]

/* ——— Моя команда ——— */

/** Однокурсник в поиске «Добавить участника» и на карточке участника команды */
export interface ClassmateRecord {
  id: string
  fullName: string
  group: string
  photo: string | null
  rating: number
  role: string
  /**
   * Через сколько миллисекунд однокурсник примет приглашение; null — пока думает.
   * Так на тестовом сервере видны оба состояния карточки: «Заявка отправлена» и принятый участник.
   */
  acceptsAfterMs: number | null
}

/** Карточка самого студента в команде: фото из макета, роль из анкеты */
export const me: ClassmateRecord = {
  id: student.id,
  fullName: student.fullName,
  group: student.group,
  photo: belovaPhoto,
  rating: student.rating,
  role: 'Аналитик данных',
  acceptsAfterMs: 0,
}

/** Однокурсники, которых можно позвать в команду, — как в выпадающем списке «Добавить участника» */
// prettier-ignore
export const classmates: ClassmateRecord[] = [
  { id: 's-1', fullName: 'Константинопольский Константин Александрович', group: 'РИ-430940', photo: konstantinPhoto, rating: 4.9, role: 'Аналитик', acceptsAfterMs: 4000 },
  { id: 's-2', fullName: 'Сидоров Иван Петрович', group: 'РИ-341103', photo: null, rating: 4.6, role: 'Бэкенд-разработчик', acceptsAfterMs: 6000 },
  { id: 's-3', fullName: 'Сидоренко Анна Владимировна', group: 'РИ-341103', photo: sidorenkoPhoto, rating: 4.9, role: 'UX/UI-дизайнер', acceptsAfterMs: null },
  { id: 's-4', fullName: 'Сидельников Константин Андреевич', group: 'РИ-341103', photo: null, rating: 4.5, role: 'Фронтенд-разработчик', acceptsAfterMs: 5000 },
  { id: 's-5', fullName: 'Сидорчук Елена Игоревна', group: 'РИ-341103', photo: null, rating: 4.7, role: 'Тестировщик', acceptsAfterMs: 5000 },
  { id: 's-6', fullName: 'Петров Иван Алексеевич', group: 'РИ-430900', photo: petrovPhoto, rating: 4.8, role: 'ML-инженер', acceptsAfterMs: 3000 },
  { id: 's-7', fullName: 'Морозова Дарья Олеговна', group: 'РИ-430941', photo: null, rating: 4.7, role: 'Дизайнер', acceptsAfterMs: 5000 },
  { id: 's-8', fullName: 'Ахметов Тимур Ринатович', group: 'РИ-430942', photo: null, rating: 4.4, role: 'Бэкенд-разработчик', acceptsAfterMs: 5000 },
]

export const initialInvitations: TeamInvitation[] = [
  {
    id: 'inv-1',
    from: 'Петров Иван',
    teamName: 'ML-старт',
    project: 'Система распознавания эмоций',
    createdAt: ago(2 * HOUR),
  },
]

/**
 * Команда «ML-старт» из фрейма «Моя команда»: тимлид Петров, Константинопольский уже в команде,
 * Сидоренко ещё не ответила на приглашение. Студент попадает сюда, если примет приглашение.
 */
export const invitationTeams: Record<
  string,
  { leadId: string; memberIds: string[]; invitedIds: string[]; teamprojectUrl: string }
> = {
  'inv-1': {
    leadId: 's-6',
    memberIds: ['s-6', 's-1'],
    invitedIds: ['s-3'],
    teamprojectUrl: 'https://teamproject.urfu.ru/#/a8ab1525-74d2572f5c1e',
  },
}
