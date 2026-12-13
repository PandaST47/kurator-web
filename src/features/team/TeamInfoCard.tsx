import { Link } from 'react-router'
import { curators } from '@/api/mock/data'
import { personName } from '@/api/mock/workspace'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Team } from '@/api/types'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useCompleteProject, useLeaveTeam } from './queries'

interface TeamInfoCardProps {
  team: Team
  meId: string
  onEdit: () => void
}

type Confirm = 'complete' | 'leave' | null

/**
 * «Информация о команде» 510 × 520 (компонент 183-1880): название, проект, ссылка, куратор.
 * «Редактировать» и «Завершить проект» видит только тимлид; участник может выйти из команды.
 */
export function TeamInfoCard({ team, meId, onEdit }: TeamInfoCardProps) {
  const [confirm, setConfirm] = useState<Confirm>(null)
  const complete = useCompleteProject()
  const leave = useLeaveTeam()
  const iAmLead = team.leadId === meId
  const active = team.status === 'active'
  const mentor = curators.find((c) => personName(c.id) === team.curator)
  const waiting = team.members.filter((member) => member.invited).length

  return (
    <section
      aria-labelledby="team-info-title"
      className="flex h-fit min-w-0 flex-col rounded-[20px] bg-card px-6 pt-[37px] pb-[35px] sm:px-10 lg:min-h-[520px]"
    >
      <div className="flex items-center justify-between gap-4">
        <h1 id="team-info-title" className="text-[22px] leading-[30px] text-black">
          {team.solo ? 'Мой проект' : 'Моя команда'}
        </h1>
        {iAmLead && active && (
          <button
            type="button"
            className="-mr-2 flex h-8 items-center gap-1.5 rounded-full px-2 text-[15px] text-ink-muted transition-colors hover:bg-page hover:text-ink"
            onClick={onEdit}
          >
            Редактировать
            <Pencil className="size-[13px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="mt-[34px] text-[18px] leading-[26px] break-words text-black">{team.name}</p>

      <dl className="mt-[41px] flex flex-col gap-[37px]">
        <Item label="Название проекта">{team.project || <Empty>Заполните позже</Empty>}</Item>
        <Item label="Ссылка на teamproject">
          {team.teamprojectUrl ? (
            <a
              href={team.teamprojectUrl}
              target="_blank"
              rel="noreferrer"
              className="block truncate rounded underline-offset-4 hover:text-accent hover:underline"
              title={team.teamprojectUrl}
            >
              {team.teamprojectUrl}
            </a>
          ) : (
            <Empty>Ссылки пока нет</Empty>
          )}
        </Item>
        <Item label="Куратор">
          {mentor ? (
            <Link className="line-link" to={'/curators/' + mentor.id}>
              {team.curator} · ★ {mentor.rating}
            </Link>
          ) : (
            (team.curator ?? 'Не назначен')
          )}
        </Item>
      </dl>
      <Link to="/support" className="line-link mt-5">
        Помощь администратора
      </Link>

      <div className="mt-auto flex flex-wrap items-center justify-end gap-3 pt-[49px]">
        {!active ? (
          <>
            <p className="mr-auto rounded-full bg-status-accepted px-3 text-[14px] leading-7 text-white">
              Проект завершён
            </p>
            <OutlineButton onClick={() => setConfirm('leave')}>Начать новый проект</OutlineButton>
          </>
        ) : iAmLead ? (
          <button
            type="button"
            className="rounded-full bg-accent px-[17px] text-[14px] leading-[31px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active"
            onClick={() => setConfirm('complete')}
          >
            Завершить проект
          </button>
        ) : (
          <OutlineButton onClick={() => setConfirm('leave')}>Выйти из команды</OutlineButton>
        )}
      </div>

      <ConfirmDialog
        open={confirm === 'complete'}
        title="Завершить проект?"
        text={
          waiting
            ? 'Кто не ответил на приглашение, в проект не попадёт. Состав больше не изменится, зато участников можно будет оценить.'
            : 'Состав больше не изменится, зато участников можно будет оценить.'
        }
        confirmLabel="Завершить"
        pending={complete.isPending}
        error={complete.error?.message}
        onConfirm={() => complete.mutate(undefined, { onSuccess: () => setConfirm(null) })}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'leave'}
        title={active ? `Выйти из команды «${team.name}»?` : 'Начать новый проект?'}
        text={
          active
            ? 'Вернуться можно только по новому приглашению тимлида.'
            : 'Завершённый проект останется в истории, а раздел «Моя команда» снова станет пустым.'
        }
        confirmLabel={active ? 'Выйти' : 'Начать'}
        tone={active ? 'danger' : 'accent'}
        pending={leave.isPending}
        error={leave.error?.message}
        onConfirm={() => leave.mutate(undefined, { onSuccess: () => setConfirm(null) })}
        onClose={() => setConfirm(null)}
      />
    </section>
  )
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[15px] leading-[22px] font-light text-ink">{label}</dt>
      <dd className="mt-2 text-[17px] leading-6 text-black">{children}</dd>
    </div>
  )
}

function Empty({ children }: { children: string }) {
  return <span className="text-ink-muted">{children}</span>
}

function OutlineButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className="rounded-full border-[1.5px] border-accent px-[17px] text-[14px] leading-[28px] font-bold text-accent transition-colors hover:bg-mint active:bg-header"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
