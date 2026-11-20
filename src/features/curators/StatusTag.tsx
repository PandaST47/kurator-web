import type { ApplicationStatus } from '@/api/types'
import { cn } from '@/lib/cn'

/** Подписи и цвета статусов — компонент «Теги» ноябрьского макета */
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  sent: 'Заявка отправлена',
  review: 'На рассмотрении',
  accepted: 'Принята',
  rejected: 'Отклонена',
}

const STATUS_CLASS: Record<ApplicationStatus, string> = {
  sent: 'bg-white text-ink',
  review: 'bg-status-review text-white',
  accepted: 'bg-status-accepted text-white',
  rejected: 'bg-status-rejected text-white',
}

interface StatusTagProps {
  status: ApplicationStatus | 'best'
  className?: string
}

/** Плашка на фото карточки: статус заявки или «Лучшее совпадение» */
export function StatusTag({ status, className }: StatusTagProps) {
  return (
    <p
      className={cn(
        'rounded-full px-[11px] text-[16px] leading-6',
        status === 'best' ? 'bg-white text-ink' : STATUS_CLASS[status],
        className,
      )}
    >
      {status === 'best' ? 'Лучшее совпадение' : STATUS_LABELS[status]}
    </p>
  )
}
