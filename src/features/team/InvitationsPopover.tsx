import { useEffect, useId, useRef, useState } from 'react'
import type { TeamInvitation } from '@/api/types'
import { cn } from '@/lib/cn'
import { formatAgo } from '@/lib/format'
import { useAnswerInvitation } from './queries'

interface InvitationsPopoverProps {
  invitations: TeamInvitation[]
  /** Пока студент в команде, принимать другие приглашения нельзя — кнопка остаётся, но список пуст */
  disabled?: boolean
}

/**
 * Кнопка «Приглашения (N)» с красной точкой и всплывающая карточка (Frame 112, 119, 120 макета).
 * Закрывается по Esc, по щелчку мимо и после ответа на последнее приглашение.
 */
export function InvitationsPopover({ invitations, disabled = false }: InvitationsPopoverProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const answer = useAnswerInvitation()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const count = disabled ? 0 : invitations.length

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="relative h-[30px] rounded-full bg-accent px-5 text-[14px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Приглашения ({count})
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-invite-dot ring-2 ring-page">
            <span className="sr-only">, есть новые</span>
          </span>
        )}
      </button>

      <section
        id={panelId}
        hidden={!open}
        aria-label="Приглашения в команду"
        className="absolute top-full right-0 z-30 mt-[14px] w-[min(539px,calc(100vw-2rem))] rounded-[20px] bg-card px-[45px] pt-[38px] pb-[39px] shadow-[0_8px_24px_-6px_rgb(26_46_36/0.25)]"
      >
        <h2 className="text-right text-[22px] leading-7 font-bold text-black">Приглашения в команду ({count})</h2>

        {count === 0 ? (
          <div className="pt-[62px] pb-[42px] text-center">
            <p className="text-[19px] leading-7">У вас нет приглашений</p>
            <p className="mx-auto mt-3 max-w-[340px] text-[16px] leading-6 text-ink-muted">
              {disabled
                ? 'Вы уже в команде. Новые приглашения появятся, если вы из неё выйдете.'
                : 'Когда тимлид пригласит вас в команду, уведомление появится здесь'}
            </p>
          </div>
        ) : (
          <ul className="mt-[38px] flex flex-col">
            {invitations.map((invitation, index) => (
              <li key={invitation.id} className={cn(index > 0 && 'mt-7 border-t border-line pt-7')}>
                <p className="text-[17px] leading-[25px] text-ink">
                  <span className="text-accent">{invitation.from}</span> пригласил вас в команду «{invitation.teamName}»
                  <br />
                  Проект: <span className="text-accent">{invitation.project}</span>
                </p>
                <p className="mt-2 text-right text-[14px] text-ink-muted">
                  <time dateTime={invitation.createdAt}>{formatAgo(invitation.createdAt)}</time>
                </p>
                <div className="mt-[18px] grid grid-cols-2 gap-[19px]">
                  <button
                    type="button"
                    className="h-[38px] rounded-full bg-accent text-[16px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active disabled:cursor-progress disabled:opacity-70"
                    disabled={answer.isPending}
                    onClick={() =>
                      answer.mutate({ invitationId: invitation.id, accept: true }, { onSuccess: () => setOpen(false) })
                    }
                  >
                    Принять
                  </button>
                  <button
                    type="button"
                    className="h-[38px] rounded-full border-[1.5px] border-accent text-[16px] font-bold text-accent transition-colors hover:bg-mint active:bg-header disabled:cursor-progress disabled:opacity-70"
                    disabled={answer.isPending}
                    onClick={() => answer.mutate({ invitationId: invitation.id, accept: false })}
                  >
                    Отклонить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {answer.isError && (
          <p role="alert" className="mt-4 text-[15px] text-forecast-low">
            {answer.error.message}
          </p>
        )}
      </section>
    </div>
  )
}
