import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'

interface ApplicationSentDialogProps {
  open: boolean
  curatorName: string
  /** «Ок», крестик, Esc и щелчок по затемнению — просто закрыть окно */
  onClose: () => void
  /** «Отмена» — отозвать только что поданную заявку */
  onCancelApplication: () => void
  isCancelling: boolean
}

/**
 * Окно «Заявка отправлена» из фрейма «Главная страница для студента увед» (компонент 460 × 149).
 * Сделано на нативном <dialog> с showModal(): фокус заперт внутри, Esc закрывает, страница под затемнением
 * недоступна для скринридера — всё это браузер даёт без библиотек.
 */
export function ApplicationSentDialog({
  open,
  curatorName,
  onClose,
  onCancelApplication,
  isCancelling,
}: ApplicationSentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const okRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const textId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // showModal ставит фокус на первую ссылку в тексте; главное действие здесь — «Ок»
      okRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={textId}
      className="dialog-pop mx-auto mt-[clamp(80px,24.3vh,351px)] overflow-visible bg-transparent p-0 backdrop:bg-overlay"
      // Закрытие по Esc приходит событием cancel: синхронизируем его с состоянием React
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Щелчок мимо окна попадает в сам <dialog> — это щелчок по затемнению
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="relative mr-[46px] w-[min(414px,calc(100vw-78px))] rounded-[24px] bg-dialog px-6 pt-[22px] pb-3 text-ink shadow-[0_24px_48px_-24px_rgb(26_46_36/0.35)]">
        <h2 id={titleId} className="text-[20px] leading-7 font-semibold">
          Заявка отправлена <span aria-hidden="true">🎉</span>
        </h2>
        <p id={textId} className="mt-1.5 text-[15px] leading-5">
          <span className="sr-only">{curatorName}. </span>
          Куратор получит уведомление и рассмотрит её в течение 2–3 дней. Отслеживайте статус в разделе{' '}
          <Link to="/applications" className="rounded text-accent hover:underline">
            «Мои заявки»
          </Link>
          .
        </p>

        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            className="h-9 rounded-full px-4 text-[14px] font-semibold text-ink transition-colors hover:bg-card disabled:cursor-progress disabled:opacity-60"
            disabled={isCancelling}
            onClick={onCancelApplication}
          >
            {isCancelling ? 'Отменяем…' : 'Отмена'}
          </button>
          <button
            type="button"
            ref={okRef}
            className="h-9 rounded-full px-4 text-[14px] font-semibold text-accent transition-colors hover:bg-mint active:bg-header"
            onClick={onClose}
          >
            Ок
          </button>
        </div>

        <button
          type="button"
          className="absolute top-[11px] -right-[46px] grid size-[30px] place-items-center rounded-full bg-dialog text-ink transition-colors hover:bg-card"
          aria-label="Закрыть"
          onClick={onClose}
        >
          <X className="size-[18px]" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
