import { Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { CuratorCard as CuratorCardData } from '@/api/types'
import { HeartIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import { ApplicationSentDialog } from './ApplicationSentDialog'
import { ForecastChip } from './ForecastChip'
import { useCancelApplication, useSendApplication, useToggleFavorite } from './queries'
import { StatusTag } from './StatusTag'

/** Сколько совпавших тегов помещается в одну строку карточки */
const VISIBLE_TAGS = 3

interface CuratorCardProps {
  curator: CuratorCardData
}

/**
 * Краткая карточка куратора в ленте студента (фрейм 350 × 458 из макета).
 * Двойной клик открывает полную карточку — так требует ТЗ; имя куратора ведёт туда же.
 * Плашка на фото показывает статус заявки (компонент «Теги») или «Лучшее совпадение».
 */
export function CuratorCard({ curator }: CuratorCardProps) {
  const navigate = useNavigate()
  const sendApplication = useSendApplication()
  const cancelApplication = useCancelApplication()
  const [dialogOpen, setDialogOpen] = useState(false)
  const toggleFavorite = useToggleFavorite()
  const badge = curator.applicationStatus ?? (curator.isBestMatch ? 'best' : null)
  const openProfile = () => navigate(`/curators/${curator.id}`)

  return (
    <article
      className="flex h-[458px] flex-col overflow-hidden rounded-card bg-card"
      aria-label={curator.fullName}
      onDoubleClick={() => !dialogOpen && openProfile()}
    >
      <div className="relative h-60 shrink-0 bg-tag">
        {curator.photo ? (
          <img src={curator.photo} alt="" className="size-full object-cover" width={350} height={240} loading="lazy" />
        ) : (
          <Initials name={curator.fullName} />
        )}

        {badge && <StatusTag status={badge} className="absolute top-[13px] left-[13px]" />}

        <button
          type="button"
          className={cn(
            'absolute top-[11px] right-[17px] grid size-7 place-items-center rounded-full transition-transform active:scale-90',
            curator.favorite ? 'text-like' : 'text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)]',
          )}
          aria-label={curator.favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          aria-pressed={curator.favorite}
          onClick={() => toggleFavorite.mutate({ curatorId: curator.id, favorite: !curator.favorite })}
        >
          <HeartIcon filled={curator.favorite} />
        </button>

        <ForecastChip forecast={curator.forecast} defaultOpen={curator.isBestMatch && !curator.applicationSent} />
      </div>

      <div className="flex flex-1 flex-col px-5 pt-3.5 pb-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[20px] leading-[27px] font-bold text-black">
            {/* Имя — ссылка на полную карточку: двойной клик из ТЗ не найти без подсказки, а ссылку видно сразу */}
            <Link to={`/curators/${curator.id}`} className="rounded hover:text-accent">
              {curator.fullName}
            </Link>
          </h3>
          <p className="mt-px mr-[5px] flex shrink-0 items-center gap-[7px] text-[14px] leading-5 text-ink">
            <Star className="size-[13px] fill-gold text-gold" strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">Рейтинг</span>
            {curator.rating.toFixed(1)}
          </p>
        </div>

        <p className="mt-[7px] text-[14px] leading-5">
          <span className="font-light text-ink-muted">{curator.position}</span>
          <span className="mx-[7px] text-[#bfb6ad]" aria-hidden="true">
            •
          </span>
          <span className="text-forest">{curator.company}</span>
        </p>

        <ul className="mt-[21px] flex flex-wrap gap-1" aria-label="Совпадающие теги">
          {curator.matchedTags.slice(0, VISIBLE_TAGS).map((tag) => (
            <li key={tag} className="rounded-full bg-tag px-[13px] text-[14px] leading-6 text-ink">
              {tag}
            </li>
          ))}
        </ul>

        {curator.applicationSent ? (
          <button type="button" className={actionClass} onClick={openProfile}>
            Подробнее
          </button>
        ) : (
          <button
            type="button"
            className={actionClass}
            disabled={sendApplication.isPending}
            aria-busy={sendApplication.isPending}
            onClick={() => sendApplication.mutate(curator.id, { onSuccess: () => setDialogOpen(true) })}
          >
            {sendApplication.isPending ? 'Отправляем…' : 'Подать заявку'}
          </button>
        )}
      </div>

      <ApplicationSentDialog
        open={dialogOpen}
        curatorName={curator.fullName}
        onClose={() => setDialogOpen(false)}
        onCancelApplication={() => cancelApplication.mutate(curator.id, { onSuccess: () => setDialogOpen(false) })}
        isCancelling={cancelApplication.isPending}
      />
    </article>
  )
}

const actionClass =
  'mt-auto -mr-1.5 self-end rounded-full bg-accent px-5 text-[14px] leading-[31px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active disabled:cursor-progress disabled:opacity-80'

/** Заглушка вместо фото, пока куратор его не загрузил */
function Initials({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
  return (
    <div
      className="grid size-full place-items-center bg-linear-to-br from-cream to-tag text-[64px] font-extrabold text-accent/25 select-none"
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
