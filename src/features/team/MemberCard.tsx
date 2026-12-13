import { Star } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { Team, TeamMember } from '@/api/types'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Initials } from '@/components/ui/Initials'
import { StatusTag } from '@/features/curators/StatusTag'
import { cn } from '@/lib/cn'
import { useDismiss } from '@/lib/useDismiss'
import { useRateMember, useRemoveMember, useTransferLead } from './queries'

interface MemberCardProps {
  member: TeamMember
  team: Team
  meId: string
}

type Confirm = 'remove' | 'lead' | null

/**
 * Карточка участника 350 × 421 (фрейм «Моя команда» 180-1681 и компонент «После завершения» 185-2084).
 * Тимлид видит в меню «…» исключение и передачу роли, остальные — только профиль.
 * Кнопка внизу зависит от состояния: «Перейти в чат», «Отменить приглашение» или «Оценить».
 */
export function MemberCard({ member, team, meId }: MemberCardProps) {
  const [confirm, setConfirm] = useState<Confirm>(null)
  const remove = useRemoveMember()
  const transfer = useTransferLead()
  const isMe = member.id === meId
  const iAmLead = team.leadId === meId
  const active = team.status === 'active'
  const canManage = iAmLead && active && !isMe && !member.invited

  return (
    <article
      className="flex min-h-[421px] flex-col overflow-hidden rounded-card bg-card"
      aria-label={isMe ? `${member.fullName} (вы)` : member.fullName}
    >
      <div className="relative h-60 shrink-0 bg-tag">
        {member.photo ? (
          <img src={member.photo} alt="" className="size-full object-cover" width={350} height={240} loading="lazy" />
        ) : (
          <Initials name={member.fullName} />
        )}

        {member.invited ? (
          <StatusTag status="sent" className="absolute top-[13px] left-[13px]" />
        ) : (
          <MemberMenu
            member={member}
            canManage={canManage}
            onRemove={() => setConfirm('remove')}
            onTransfer={() => setConfirm('lead')}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-3.5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[20px] leading-[27px] font-bold [overflow-wrap:anywhere] text-black">
            {member.fullName}
            {/* В макете своя карточка ничем не отмечена — пометка только для скринридера */}
            {isMe && <span className="sr-only"> (вы)</span>}
          </h3>
          <p className="mt-px mr-[5px] flex shrink-0 items-center gap-[7px] text-[14px] leading-5 text-ink">
            <Star className="size-[13px] fill-gold text-gold" strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">Рейтинг</span>
            {member.rating.toFixed(1)}
          </p>
        </div>

        <p className="mt-[7px] text-[14px] leading-5">
          <span className="font-light text-ink-muted">{member.group}</span>
          <span className="mx-[7px] text-[#bfb6ad]" aria-hidden="true">
            •
          </span>
          <span className="text-forest">{member.id === team.leadId ? 'Тимлид' : member.role}</span>
        </p>

        <MemberAction
          member={member}
          isMe={isMe}
          iAmLead={iAmLead}
          active={active}
          onCancelInvite={() => remove.mutate(member.id)}
          cancelling={remove.isPending}
        />
      </div>

      <ConfirmDialog
        open={confirm === 'remove'}
        title="Исключить из команды?"
        text={`${member.fullName} перестанет видеть проект и чат команды. Позвать обратно можно через «Добавить участника».`}
        confirmLabel="Исключить"
        tone="danger"
        pending={remove.isPending}
        error={remove.error?.message}
        onConfirm={() => remove.mutate(member.id, { onSuccess: () => setConfirm(null) })}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'lead'}
        title="Передать роль тимлида?"
        text={`Редактировать команду, приглашать участников и завершать проект сможет только ${member.fullName}.`}
        confirmLabel="Передать роль"
        pending={transfer.isPending}
        error={transfer.error?.message}
        onConfirm={() => transfer.mutate(member.id, { onSuccess: () => setConfirm(null) })}
        onClose={() => setConfirm(null)}
      />
    </article>
  )
}

const actionClass =
  'mt-auto -mr-1.5 self-end rounded-full bg-member-action px-5 text-[14px] leading-[31px] font-bold text-white transition-colors hover:bg-member-action-hover disabled:cursor-progress disabled:opacity-80'

interface MemberActionProps {
  member: TeamMember
  isMe: boolean
  iAmLead: boolean
  active: boolean
  onCancelInvite: () => void
  cancelling: boolean
}

function MemberAction({ member, isMe, iAmLead, active, onCancelInvite, cancelling }: MemberActionProps) {
  if (isMe) return null
  if (member.invited) {
    // Отозвать приглашение может только тимлид; остальным достаточно плашки на фото
    return iAmLead ? (
      <button type="button" className={actionClass} disabled={cancelling} onClick={onCancelInvite}>
        {cancelling ? 'Отменяем…' : 'Отменить приглашение'}
      </button>
    ) : null
  }
  if (active) {
    return (
      <Link to={`/chat?with=${member.id}`} className={actionClass}>
        Перейти в чат
      </Link>
    )
  }
  return (
    <>
      <Link className="line-link my-2" to={'/students/' + member.id}>
        Подробный отзыв
      </Link>
      <RateButton member={member} />
    </>
  )
}

interface MemberMenuProps {
  member: TeamMember
  canManage: boolean
  onRemove: () => void
  onTransfer: () => void
}

/** Кнопка «•••» в левом верхнем углу фото и меню из макета */
function MemberMenu({ member, canManage, onRemove, onTransfer }: MemberMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useDismiss(rootRef, open, (reason) => {
    setOpen(false)
    if (reason === 'escape') buttonRef.current?.focus()
  })

  const choose = (action: () => void) => () => {
    setOpen(false)
    action()
  }

  return (
    <div ref={rootRef} className="absolute top-[14px] left-4">
      <button
        ref={buttonRef}
        type="button"
        // Сама «пилюля» 36 × 16, как в макете, но нажимать удобно по области 44 × 32
        className="relative grid h-4 w-9 place-items-center rounded-full bg-white text-sage shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors before:absolute before:-inset-x-1 before:-inset-y-2 hover:text-ink"
        aria-label={`Действия: ${member.fullName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="flex gap-[3px]" aria-hidden="true">
          <span className="size-[3.5px] rounded-full bg-current" />
          <span className="size-[3.5px] rounded-full bg-current" />
          <span className="size-[3.5px] rounded-full bg-current" />
        </span>
      </button>

      {open && (
        <ul
          id={menuId}
          role="menu"
          aria-label={`Действия: ${member.fullName}`}
          className="absolute top-[23px] left-0 z-20 w-max min-w-[200px] rounded-[12px] bg-page py-[11px] shadow-[0_8px_24px_-6px_rgb(26_46_36/0.3)]"
        >
          {canManage && (
            <>
              <MenuItem onClick={choose(onRemove)}>Исключить из команды</MenuItem>
              <MenuItem onClick={choose(onTransfer)}>Передать роль тимлида</MenuItem>
            </>
          )}
          <li role="none">
            <Link role="menuitem" to={`/students/${member.id}`} className={menuItemClass}>
              Открыть профиль
            </Link>
          </li>
        </ul>
      )}
    </div>
  )
}

const menuItemClass = 'block w-full px-5 text-left text-[14px] leading-[27px] text-ink transition-colors hover:bg-card'

function MenuItem({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <li role="none">
      <button type="button" role="menuitem" className={menuItemClass} onClick={onClick}>
        {children}
      </button>
    </li>
  )
}

/** «Оценить» после завершения проекта: пять звёзд во всплывающем окне, оценку можно поменять */
function RateButton({ member }: { member: TeamMember }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const rate = useRateMember()
  const [hover, setHover] = useState(0)
  const titleId = useId()

  useDismiss(rootRef, open, () => setOpen(false))

  const shown = hover || member.myScore || 0

  return (
    <div ref={rootRef} className="relative mt-auto -mr-1.5 self-end">
      <button
        type="button"
        className={cn(actionClass, 'mt-0 mr-0 flex items-center gap-1.5')}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {member.myScore ? (
          <>
            Ваша оценка {member.myScore}
            <Star className="size-3.5 fill-white" strokeWidth={0} aria-hidden="true" />
          </>
        ) : (
          'Оценить'
        )}
      </button>

      {open && (
        <div
          role="group"
          aria-labelledby={titleId}
          className="absolute right-0 bottom-[calc(100%+8px)] z-20 w-[240px] rounded-[16px] bg-page px-5 pt-4 pb-4 shadow-[0_8px_24px_-6px_rgb(26_46_36/0.3)]"
        >
          <p id={titleId} className="text-[15px] leading-[22px]">
            Как вам работалось в команде?
          </p>
          <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                className="grid size-9 place-items-center rounded-full transition-transform hover:scale-110 disabled:cursor-progress"
                aria-label={`${score} из 5`}
                aria-pressed={member.myScore === score}
                disabled={rate.isPending}
                onMouseEnter={() => setHover(score)}
                onFocus={() => setHover(score)}
                onClick={() => rate.mutate({ studentId: member.id, score }, { onSuccess: () => setOpen(false) })}
              >
                <Star
                  className={cn('size-6', score <= shown ? 'fill-gold text-gold' : 'text-line')}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
          {rate.isError && <p className="mt-1 text-[13px] text-danger">{rate.error.message}</p>}
        </div>
      )}
    </div>
  )
}
