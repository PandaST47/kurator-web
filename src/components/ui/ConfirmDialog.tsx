import { useEffect, useId, useRef } from 'react'
import { cn } from '@/lib/cn'

interface ConfirmDialogProps {
  open: boolean
  title: string
  text: string
  confirmLabel: string
  /** danger — красная кнопка, как «Удалить команду» в макете; accent — обычная зелёная */
  tone?: 'danger' | 'accent'
  pending?: boolean
  error?: string | null
  onConfirm: () => void
  onClose: () => void
}

/**
 * Подтверждение действий, которые трудно отменить: удалить команду, исключить участника, передать роль,
 * завершить проект. В макете таких окон нет — собрано из элементов окна «Заявка отправлена».
 * Фокус ставится на «Отмена»: случайный Enter ничего не сломает.
 */
export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  tone = 'accent',
  pending = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const textId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      cancelRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={textId}
      className="dialog-pop mx-auto mt-[clamp(80px,24vh,320px)] w-[min(460px,calc(100vw-2rem))] max-w-none rounded-[24px] bg-dialog p-0 text-ink shadow-[0_24px_48px_-24px_rgb(26_46_36/0.35)] backdrop:bg-overlay"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="px-7 pt-6 pb-5">
        <h2 id={titleId} className="text-[20px] leading-7 font-semibold">
          {title}
        </h2>
        <p id={textId} className="mt-2 text-[15px] leading-[22px] text-ink-soft">
          {text}
        </p>
        {error && (
          <p role="alert" className="mt-3 text-[14px] text-forecast-low">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            className="h-[38px] rounded-full border-[1.5px] border-accent px-5 text-[15px] font-bold text-accent transition-colors hover:bg-mint active:bg-header"
            onClick={onClose}
          >
            Отмена
          </button>
          <button
            type="button"
            className={cn(
              'h-[38px] rounded-full px-5 text-[15px] font-bold text-white transition-colors disabled:cursor-progress disabled:opacity-70',
              tone === 'danger'
                ? 'bg-danger hover:bg-danger-hover'
                : 'bg-accent hover:bg-accent-hover active:bg-accent-active',
            )}
            disabled={pending}
            aria-busy={pending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
