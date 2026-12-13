import { useWorkspace, canApply } from '@/api/mock/workspace'
import { ReviewForm } from '@/features/student/ReviewForm'
import { details } from '@/features/student/profiles'
import { ArrowDownUp, ArrowLeft, Star } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import type { CuratorProfile, ProfileTag } from '@/api/types'
import { HeartIcon } from '@/components/ui/icons'
import { ApplicationSentDialog } from '@/features/curators/ApplicationSentDialog'
import { CompatibilityBadge } from '@/features/curators/CompatibilityBadge'
import {
  useCancelApplication,
  useCuratorProfile,
  useSendApplication,
  useToggleFavorite,
} from '@/features/curators/queries'
import { STATUS_LABELS } from '@/features/curators/StatusTag'
import { cn } from '@/lib/cn'
import { formatAgo, plural } from '@/lib/format'

const TABS = [
  { id: 'tags', label: 'Теги по разделам' },
  { id: 'projects', label: 'История проектов' },
  { id: 'reviews', label: 'Отзывы студентов' },
] as const

type TabId = (typeof TABS)[number]['id']

/** Сколько отзывов видно до «Показать все отзывы» — в макете три */
const REVIEWS_PREVIEW = 3

/**
 * Полная карточка куратора — три фрейма макета (1920 × 1675), по одному на вкладку.
 * Открытая вкладка хранится в адресе (?tab=projects), поэтому ссылкой можно поделиться и «Назад» в браузере работает.
 */
export function CuratorProfilePage() {
  const { curatorId = '' } = useParams()
  const navigate = useNavigate()
  const profile = useCuratorProfile(curatorId)

  return (
    <main className="mx-auto max-w-[1920px] px-4 pt-8 pb-24 sm:px-8 lg:px-[5vw] lg:pt-8">
      <button
        type="button"
        className="-ml-3 flex h-11 items-center gap-3 rounded-full px-3 text-[22px] leading-7 text-ink transition-colors hover:bg-card"
        // Открыли карточку по прямой ссылке — возвращаемся на главную, а не за пределы сайта
        onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
      >
        <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
        Назад
      </button>

      <div className="mx-auto mt-[6px] max-w-[1418px]">
        {profile.isPending ? (
          <ProfileSkeleton />
        ) : profile.isError ? (
          <div className="rounded-card bg-card px-6 py-12 text-center">
            <h1 className="text-[24px] font-semibold">Куратор не найден</h1>
            <p className="mt-2 text-[18px] text-ink-soft">
              Возможно, анкету скрыли. Вернитесь к ленте и выберите другого.
            </p>
            <Link to="/" className="mt-6 inline-block rounded-full bg-accent px-6 leading-10 font-bold text-white">
              К подбору куратора
            </Link>
          </div>
        ) : (
          <ProfileView profile={profile.data} />
        )}
      </div>
    </main>
  )
}

function ProfileView({ profile }: { profile: CuratorProfile }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: TabId = TABS.some((item) => item.id === searchParams.get('tab'))
    ? (searchParams.get('tab') as TabId)
    : 'tags'
  const s = useWorkspace()
  const toggleFavorite = useToggleFavorite()
  const sendApplication = useSendApplication()
  const cancelApplication = useCancelApplication()
  const [dialogOpen, setDialogOpen] = useState(false)
  const tabsId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const selectTab = (id: TabId) => setSearchParams(id === 'tags' ? {} : { tab: id }, { replace: true })

  // Стрелки переключают вкладки — стандартное поведение tablist для клавиатуры
  const onTabKeyDown = (event: KeyboardEvent, index: number) => {
    const shift = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!shift) return
    const next = (index + shift + TABS.length) % TABS.length
    selectTab(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(300px,32%)_1fr] lg:gap-[6vw]">
        <div className="aspect-[16/9] w-full max-w-[400px] overflow-hidden rounded-card bg-tag sm:aspect-[3/4]">
          {profile.portrait ? (
            <img
              src={profile.portrait}
              alt=""
              className="size-full object-cover max-sm:object-[center_10%]"
              width={400}
              height={533}
            />
          ) : (
            <div
              className="grid size-full place-items-center bg-linear-to-br from-cream to-tag text-[96px] font-extrabold text-accent/25"
              aria-hidden="true"
            >
              {profile.fullName
                .split(' ')
                .slice(0, 2)
                .map((part) => part[0])
                .join('')}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col lg:pt-[18px]">
          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
            <h1 className="text-[24px] leading-8 font-semibold text-black lg:text-[32px] lg:leading-10">
              {profile.fullName}
            </h1>
            {s.role === 'student' && (
              <button
                type="button"
                className={cn(
                  'flex h-10 items-center gap-3 rounded-full px-3 text-[18px] transition-colors hover:bg-card lg:-mr-3',
                  profile.favorite ? 'text-like' : 'text-ink-muted',
                )}
                aria-pressed={profile.favorite}
                onClick={() => toggleFavorite.mutate({ curatorId: profile.id, favorite: !profile.favorite })}
              >
                <span className={profile.favorite ? 'text-ink' : undefined}>
                  {profile.favorite ? 'В избранном' : 'В избранное'}
                </span>
                <HeartIcon filled={profile.favorite} className="h-[22px] w-[26px]" />
              </button>
            )}
          </div>

          <p className="mt-2 text-[20px] leading-7">
            <span className="font-light text-ink-muted">{profile.position}</span>
            <span className="mx-[10px] text-[#bfb6ad]" aria-hidden="true">
              •
            </span>
            <span className="text-forest">{profile.company}</span>
          </p>

          <div className="mt-[22px] flex flex-wrap items-center gap-x-[38px] gap-y-3">
            <p className="flex items-center gap-2 text-[20px] leading-7">
              <Star className="size-[22px] fill-gold text-gold" strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">Рейтинг</span>
              {profile.rating.toFixed(1)}
              <span className="ml-3 text-[17px] font-light text-ink-muted">
                {profile.reviewsCount} {plural(profile.reviewsCount, ['отзыв', 'отзыва', 'отзывов'])}
              </span>
            </p>
            <CompatibilityBadge forecast={profile.forecast} />
          </div>

          <h2 className="order-1 mt-7 text-[20px] leading-7 font-medium lg:order-none">О себе</h2>
          <p className="order-2 mt-4 max-w-[900px] text-[19px] leading-[30px] text-ink lg:order-none">
            {profile.about}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-8 lg:gap-6">
            {s.role === 'admin' && (
              <a className="line-link" href={'mailto:' + details(profile.id).email}>
                {details(profile.id).email}
              </a>
            )}
            {s.role === 'student' &&
              (profile.applicationStatus ? (
                <p className="flex h-[43px] items-center rounded-full bg-card px-7 text-[18px] font-semibold text-accent">
                  {STATUS_LABELS[profile.applicationStatus]}
                </p>
              ) : canApply() ? (
                <button
                  type="button"
                  className="h-[43px] rounded-full bg-accent px-4 text-[16px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active disabled:cursor-progress disabled:opacity-80 sm:px-8 sm:text-[18px]"
                  disabled={sendApplication.isPending}
                  aria-busy={sendApplication.isPending}
                  onClick={() => sendApplication.mutate(profile.id, { onSuccess: () => setDialogOpen(true) })}
                >
                  {sendApplication.isPending ? 'Отправляем…' : 'Подать заявку'}
                </button>
              ) : (
                <Link className="line-link" to="/team">
                  Заявку подаёт тимлид
                </Link>
              ))}
            {s.role !== 'mentor' && (
              <Link
                to={`/chat?with=${profile.id}`}
                className="flex h-[43px] items-center rounded-full border-[1.5px] border-accent px-4 text-[16px] font-bold text-accent transition-colors hover:bg-mint active:bg-header sm:px-8 sm:text-[18px]"
              >
                Перейти в чат
              </Link>
            )}
            {s.role === 'student' && profile.applicationStatus === 'accepted' && <ReviewForm id={profile.id} />}
          </div>
        </div>
      </div>

      <div className="mt-[58px] lg:mt-[62px]">
        <div role="tablist" aria-label="Подробнее о кураторе" className="flex flex-wrap gap-x-10 gap-y-2">
          {TABS.map((item, index) => {
            const selected = item.id === tab
            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`${tabsId}-${item.id}`}
                aria-selected={selected}
                aria-controls={`${tabsId}-${item.id}-panel`}
                tabIndex={selected ? 0 : -1}
                className={cn(
                  'border-b-[3px] px-[7px] pb-1 text-[22px] leading-8 text-ink transition-colors',
                  selected ? 'border-accent' : 'border-transparent hover:border-line',
                )}
                onClick={() => selectTab(item.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`${tabsId}-${tab}-panel`}
          aria-labelledby={`${tabsId}-${tab}`}
          tabIndex={0}
          className="mt-[46px] rounded-lg"
        >
          {tab === 'tags' && <TagsTab profile={profile} />}
          {tab === 'projects' && <ProjectsTab profile={profile} />}
          {tab === 'reviews' && <ReviewsTab profile={profile} />}
        </div>
      </div>

      <ApplicationSentDialog
        open={dialogOpen}
        curatorName={profile.fullName}
        onClose={() => setDialogOpen(false)}
        onCancelApplication={() => cancelApplication.mutate(profile.id, { onSuccess: () => setDialogOpen(false) })}
        isCancelling={cancelApplication.isPending}
      />
    </>
  )
}

const MONTHS = ['месяц', 'месяца', 'месяцев'] as const

function TagsTab({ profile }: { profile: CuratorProfile }) {
  const groups: [string, ProfileTag[]][] = [
    ['Навыки', profile.sections.skills],
    ['Цели', profile.sections.goals],
    ['Интересы', profile.sections.interests],
    [
      'Доступность',
      [
        {
          name: `${profile.hoursPerWeek} ${plural(profile.hoursPerWeek, ['час', 'часа', 'часов'])} в неделю`,
          matched: true,
        },
      ],
    ],
    [
      'Планируемая продолжительность менторства',
      profile.durations.map((months) => ({ name: `${months} ${plural(months, MONTHS)}`, matched: true })),
    ],
  ]

  return (
    <div className="flex flex-col gap-[22px]">
      <p className="sr-only">Залитые теги совпадают с вашей анкетой.</p>
      {groups.map(([title, tags]) => (
        <section key={title}>
          <h3 className="text-[20px] leading-7 font-medium">{title}</h3>
          <ul className="mt-[13px] flex max-w-[960px] flex-wrap gap-x-4 gap-y-[15px]">
            {tags.map((tag) => (
              <li
                key={tag.name}
                className={cn(
                  'flex h-[43px] items-center rounded-full border-[1.5px] px-[31px] text-[20px]',
                  tag.matched ? 'border-[#c9c1b6] bg-tag text-ink' : 'border-line text-ink-muted',
                )}
              >
                {tag.name}
                {tag.matched && <span className="sr-only"> — совпадает</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function ProjectsTab({ profile }: { profile: CuratorProfile }) {
  if (!profile.projects.length) {
    return <p className="text-[18px] text-ink-soft">Куратор ещё не вёл проекты на платформе.</p>
  }
  return (
    <div className="max-w-[960px] overflow-x-auto">
      <p className="mb-4">
        Всего {profile.projects.length} · Успешно {profile.projects.filter((p) => p.score >= 60).length} · Зачёт{' '}
        {profile.projects.filter((p) => p.score >= 40 && p.score < 60).length} · Без зачёта{' '}
        {profile.projects.filter((p) => p.score < 40).length}
      </p>
      <table className="w-full min-w-[560px] border-collapse border border-line text-[19px] leading-7">
        <caption className="sr-only">Проекты, которые вёл куратор, и итоговые баллы БРС</caption>
        <thead className="bg-table-head">
          <tr className="h-[51px]">
            <th scope="col" className="border border-line px-8 text-left font-normal">
              Название проекта
            </th>
            <th scope="col" className="w-[220px] border border-line font-normal">
              Балл БРС
            </th>
            <th scope="col" className="w-[220px] border border-line font-normal">
              Ссылка
            </th>
          </tr>
        </thead>
        <tbody>
          {profile.projects.map((project) => (
            <tr key={project.title} className="h-[51px]">
              <td className="border border-line px-8">{project.title}</td>
              <td className="border border-line text-center tabular-nums">{project.score}</td>
              <td className="border border-line text-center">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded text-ink-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Ссылка<span className="sr-only"> на проект «{project.title}» в Тимпроджекте</span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ReviewsTab({ profile }: { profile: CuratorProfile }) {
  const [newestFirst, setNewestFirst] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const sorted = [...profile.reviews].sort((a, b) =>
    newestFirst ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt),
  )
  const visible = showAll ? sorted : sorted.slice(0, REVIEWS_PREVIEW)

  return (
    <div className="max-w-[860px]">
      <button
        type="button"
        className="-ml-2 flex h-10 items-center gap-2 rounded-full px-2 text-[19px] text-ink transition-colors hover:bg-card"
        onClick={() => setNewestFirst((value) => !value)}
      >
        <ArrowDownUp className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
        {newestFirst ? 'Сначала новые' : 'Сначала старые'}
      </button>

      <ul className="mt-5 flex flex-col gap-[38px]">
        {visible.map((review) => (
          <li key={review.id}>
            <p className="flex flex-wrap items-baseline gap-x-3 text-[19px] leading-7">
              <span className="flex items-center gap-2 self-center">
                <Star className="size-[21px] fill-gold text-gold" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">Оценка</span>
                {String(review.rating).replace('.', ',')}
              </span>
              <span className="ml-1">{review.author}</span>
              <time dateTime={review.createdAt} className="text-[16px] font-light text-ink-muted">
                {formatAgo(review.createdAt)}
              </time>
            </p>
            <p className="mt-3 text-[19px] leading-[30px]">{review.text}</p>
          </li>
        ))}
      </ul>

      {!showAll && profile.reviews.length > REVIEWS_PREVIEW && (
        <button
          type="button"
          className="mt-8 rounded text-[17px] font-light text-ink-muted underline-offset-4 hover:text-ink hover:underline"
          onClick={() => setShowAll(true)}
        >
          Показать все отзывы ({profile.reviewsCount})
        </button>
      )}
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div
      className="grid gap-8 motion-safe:animate-pulse lg:grid-cols-[minmax(300px,32%)_1fr] lg:gap-[6vw]"
      aria-busy="true"
    >
      <div className="aspect-[3/4] max-w-[400px] rounded-card bg-skeleton" />
      <div className="flex flex-col gap-4 pt-[18px]">
        <div className="h-10 w-2/3 rounded-full bg-skeleton" />
        <div className="h-6 w-1/3 rounded-full bg-skeleton" />
        <div className="mt-12 h-40 rounded-card bg-skeleton" />
      </div>
      <span className="sr-only">Загружаем карточку куратора…</span>
    </div>
  )
}
