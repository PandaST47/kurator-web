import { ExternalLink, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Team } from '@/api/types'
import { CreateTeamDialog } from '@/features/team/CreateTeamDialog'
import { InvitationsPopover } from '@/features/team/InvitationsPopover'
import { useLeaveTeam, useTeamState } from '@/features/team/queries'
import { TeamIllustration } from '@/features/team/TeamIllustration'

const STEPS = [
  'Создайте команду или примите приглашение',
  'Найдите куратора в ленте',
  'Получите одобрение админа',
  'Начните работу над проектом',
]

/** «Моя команда» (фреймы 1920 × 1034): подсказка слева, пустое состояние или состав команды справа */
export function TeamPage() {
  const { data, isPending, isError, refetch } = useTeamState()
  const [creating, setCreating] = useState(false)

  return (
    <main className="mx-auto grid max-w-[1920px] gap-10 px-4 pt-8 pb-20 sm:px-8 lg:grid-cols-[509px_1fr] lg:gap-[84px] lg:px-[80px] lg:pt-[103px] lg:pr-[101px]">
      <aside className="h-fit rounded-[20px] bg-card px-[42px] pt-[40px] pb-[46px] lg:order-none">
        <h2 className="flex items-center gap-3 text-[20px] leading-7">
          <span className="text-[30px] leading-none" aria-hidden="true">
            💡
          </span>
          Как начать работу в команде?
        </h2>
        <ol className="mt-[32px] list-decimal pl-[18px] text-[18px] leading-[26px] marker:text-ink">
          {STEPS.map((step) => (
            <li key={step} className="pl-1">
              {step}
            </li>
          ))}
        </ol>
      </aside>

      <section aria-labelledby="team-title" className="min-w-0">
        <div className="flex items-center justify-between gap-4 lg:pt-1">
          <h1 id="team-title" className="text-[32px] leading-10 text-ink">
            Моя команда
          </h1>
          {data && <InvitationsPopover invitations={data.invitations} disabled={Boolean(data.team)} />}
        </div>

        {isPending ? (
          <div className="mx-auto mt-[60px] h-[300px] max-w-[560px] rounded-card bg-skeleton motion-safe:animate-pulse" />
        ) : isError ? (
          <p className="mt-10 rounded-card bg-card px-6 py-10 text-center text-[16px]">
            Не получилось загрузить команду.{' '}
            <button type="button" className="font-bold text-accent underline" onClick={() => void refetch()}>
              Повторить
            </button>
          </p>
        ) : data.team ? (
          <TeamCard team={data.team} />
        ) : (
          <div className="flex flex-col items-center pt-[64px] text-center">
            <TeamIllustration />
            <p className="mt-[60px] text-[24px] leading-8">У вас пока нет команды</p>
            <p className="mt-[18px] max-w-[460px] text-[17px] leading-[25px] text-ink-muted">
              Вы можете создать свою команду и стать тимлидом, или дождаться приглашения от других студентов
            </p>
            <button
              type="button"
              className="mt-[26px] flex h-[38px] items-center gap-2 rounded-full bg-accent px-5 text-[16px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active"
              onClick={() => setCreating(true)}
            >
              Создать команду
              <Plus className="size-4" strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <CreateTeamDialog open={creating} onClose={() => setCreating(false)} />
    </main>
  )
}

/**
 * Состав команды после создания или принятия приглашения. Отдельного фрейма в макете пока нет —
 * собрано из тех же элементов (карточка-подсказка, кнопки, статусные теги), чтобы сценарий не обрывался.
 */
function TeamCard({ team }: { team: Team }) {
  const leave = useLeaveTeam()
  const approved = team.status === 'approved'

  return (
    <div className="mt-[44px] max-w-[760px] rounded-[20px] bg-card px-[42px] pt-9 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[26px] leading-9 font-semibold">«{team.name}»</h2>
        <p
          className={
            approved
              ? 'rounded-full bg-status-accepted px-3 text-[16px] leading-7 text-white'
              : 'rounded-full bg-status-review px-3 text-[16px] leading-7 text-white'
          }
        >
          {approved ? 'Одобрена админом' : 'На проверке у админа'}
        </p>
      </div>

      <dl className="mt-6 grid gap-x-8 gap-y-3 text-[18px] leading-7 sm:grid-cols-[200px_1fr]">
        <dt className="text-ink-muted">Проект</dt>
        <dd>{team.project || <span className="text-ink-muted">заполните позже</span>}</dd>
        <dt className="text-ink-muted">Тимпроджект</dt>
        <dd>
          {team.teamprojectUrl ? (
            <a
              href={team.teamprojectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded text-accent underline-offset-4 hover:underline"
            >
              Открыть проект
              <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : (
            <span className="text-ink-muted">ссылки пока нет</span>
          )}
        </dd>
        <dt className="text-ink-muted">Состав ({team.members.length}/5)</dt>
        <dd>
          <ul className="flex flex-col gap-1">
            {team.members.map((member) => (
              <li key={member.id}>
                {member.fullName} <span className="text-ink-muted">{member.group}</span>
              </li>
            ))}
          </ul>
        </dd>
      </dl>

      <p className="mt-6 text-[16px] leading-6 text-ink-soft">
        {approved
          ? 'Команда одобрена — выберите куратора и подайте заявку от команды.'
          : 'Админ проверит команду в течение дня. Пока можно присмотреть куратора в ленте.'}
      </p>

      <div className="mt-6 flex flex-wrap gap-4">
        <Link
          to="/"
          className="flex h-[38px] items-center rounded-full bg-accent px-6 text-[16px] font-bold text-white transition-colors hover:bg-accent-hover"
        >
          Найти куратора
        </Link>
        <button
          type="button"
          className="h-[38px] rounded-full border-[1.5px] border-accent px-6 text-[16px] font-bold text-accent transition-colors hover:bg-mint disabled:opacity-60"
          disabled={leave.isPending}
          onClick={() => leave.mutate()}
        >
          Выйти из команды
        </button>
      </div>
    </div>
  )
}
