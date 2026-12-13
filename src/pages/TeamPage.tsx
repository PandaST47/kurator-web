import { Link } from 'react-router'
import { chooseMemberRole } from '@/api/mock/server'
import { useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Team } from '@/api/types'
import { InvitationsPopover } from '@/features/team/InvitationsPopover'
import { MemberCard } from '@/features/team/MemberCard'
import { useInviteMember, useTeamState } from '@/features/team/queries'
import { StudentSearch } from '@/features/team/StudentSearch'
import { TeamFormDialog, MAX_TEAM_SIZE } from '@/features/team/TeamFormDialog'
import { TeamIllustration } from '@/features/team/TeamIllustration'
import { TeamInfoCard } from '@/features/team/TeamInfoCard'
import { useStudentProfile } from '@/features/student/queries'
import { useDismiss } from '@/lib/useDismiss'

const STEPS = [
  'Создайте команду или примите приглашение',
  'Найдите куратора в ленте',
  'Получите одобрение админа',
  'Начните работу над проектом',
]

type DialogMode = 'team' | 'solo' | 'edit' | null

/**
 * «Моя команда» (фреймы 1920 × 1034). Без команды — подсказка, пустое состояние и приглашения;
 * с командой (фрейм 180-1681) — «Информация о команде» слева и карточки участников справа.
 */
export function TeamPage() {
  const { data, isPending, isError, refetch } = useTeamState()
  const { data: me } = useStudentProfile()
  const [dialog, setDialog] = useState<DialogMode>(null)
  const team = data?.team ?? null
  const client = useQueryClient()

  return (
    <main
      className={
        team
          ? 'mx-auto grid max-w-[1920px] grid-cols-1 gap-10 px-4 pt-8 pb-20 sm:px-8 lg:grid-cols-[minmax(330px,30%)_1fr] lg:gap-10 lg:px-[5vw] lg:pt-16 lg:pr-[5vw]'
          : 'mx-auto grid max-w-[1920px] grid-cols-1 gap-10 px-4 pt-8 pb-20 sm:px-8 lg:grid-cols-[minmax(330px,30%)_1fr] lg:gap-10 lg:px-[5vw] lg:pt-16 lg:pr-[5vw]'
      }
    >
      {team && me ? (
        <>
          <div className="stack">
            <TeamInfoCard team={team} meId={me.id} onEdit={() => setDialog('edit')} />
            {team.status === 'active' && (
              <label className="block font-bold">
                Моя роль в проекте
                <select
                  className="control mt-2"
                  value={team.members.find((m) => m.id === me.id)?.role}
                  onChange={(e) => {
                    chooseMemberRole(e.target.value)
                    void client.invalidateQueries({ queryKey: ['team'] })
                  }}
                >
                  {[
                    'Аналитик данных',
                    'Бэкенд-разработчик',
                    'Фронтенд-разработчик',
                    'UX/UI-дизайнер',
                    'ML-инженер',
                    'Тестировщик',
                  ].map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <Members team={team} meId={me.id} />
        </>
      ) : (
        <>
          <aside className="h-fit rounded-[20px] bg-card px-[42px] pt-[40px] pb-[46px] max-lg:order-last">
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
            <Link className="line-link mt-6 inline-block" to="/support">
              Попросить помощи у администратора
            </Link>
          </aside>

          <section aria-labelledby="team-title" className="min-w-0">
            <div className="flex items-center justify-between gap-2 lg:pt-1">
              <h1 id="team-title" className="text-[21px] leading-8 text-ink sm:text-[32px] sm:leading-10">
                Моя команда
              </h1>
              {data && <InvitationsPopover invitations={data.invitations} />}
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
                  onClick={() => setDialog('team')}
                >
                  Создать команду
                  <Plus className="size-4" strokeWidth={2.25} aria-hidden="true" />
                </button>
                {/* Фрейм «Одиночный проект» есть, а входа в него в макете нет — пока это ссылка под кнопкой */}
                <button
                  type="button"
                  className="mt-3 rounded-full px-3 text-[15px] leading-8 text-ink-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
                  onClick={() => setDialog('solo')}
                >
                  Буду делать проект один
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* key: каждое открытие — новая форма с актуальными значениями команды */}
      <TeamFormDialog
        key={dialog ?? 'closed'}
        open={dialog !== null}
        team={dialog === 'edit' ? team : null}
        solo={dialog === 'solo' || (dialog === 'edit' && Boolean(team?.solo))}
        onClose={() => setDialog(null)}
      />
    </main>
  )
}

/** «Участники» и «Добавить участника» над карточками — правая часть фрейма 180-1681 */
function Members({ team, meId }: { team: Team; meId: string }) {
  const [adding, setAdding] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const invite = useInviteMember()
  const canInvite = team.leadId === meId && team.status === 'active' && !team.solo
  const full = team.members.length >= MAX_TEAM_SIZE

  useDismiss(rootRef, adding, () => setAdding(false))

  return (
    <section aria-labelledby="members-title" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="members-title" className="text-[32px] leading-10 text-forest">
          Участники
          {!team.solo && (
            <span className="sr-only">
              : {team.members.length} из {MAX_TEAM_SIZE}
            </span>
          )}
        </h2>
        {canInvite && (
          <div ref={rootRef} className="relative">
            <button
              type="button"
              className="h-[30px] rounded-full bg-accent px-4 text-[14px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active disabled:cursor-not-allowed disabled:bg-accent-disabled"
              disabled={full}
              title={full ? `В команде уже ${MAX_TEAM_SIZE} человек` : undefined}
              aria-expanded={adding}
              onClick={() => setAdding((value) => !value)}
            >
              Добавить участника
            </button>
            {adding && (
              <StudentSearch
                className="absolute top-[calc(100%+12px)] right-0"
                excludeIds={team.members.map((member) => member.id)}
                onPick={(student) => {
                  setAdding(false)
                  invite.mutate(student.id)
                }}
                onClose={() => setAdding(false)}
              />
            )}
          </div>
        )}
      </div>

      {invite.isError && (
        <p role="alert" className="mt-3 text-[15px] text-danger">
          {invite.error.message}
        </p>
      )}

      <ul
        className="mt-[61px] grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),350px))] gap-10"
        aria-label="Состав команды"
      >
        {team.members.map((member) => (
          <li key={member.id}>
            <MemberCard member={member} team={team} meId={meId} />
          </li>
        ))}
      </ul>
    </section>
  )
}
