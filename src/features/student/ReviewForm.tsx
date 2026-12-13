import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import { actor, average, notify, save, useWorkspace } from '@/api/mock/workspace'
export function qualities(id: string) {
  return id.startsWith('s-')
    ? ['Пунктуальность', 'Самостоятельность', 'Качество работы', 'Коммуникабельность', 'Инициативность']
    : [
        'Пунктуальность',
        'Коммуникабельность',
        'Понятность объяснений',
        'Качество обратной связи',
        'Организация процесса',
      ]
}
export function ReviewForm({ id }: { id: string }) {
  const s = useWorkspace()
  const own = actor(s)
  const client = useQueryClient()
  const old = s.reviews.find((v) => v.from === own && v.to === id)
  const [open, toggle] = useState(false)
  const [stars, setStars] = useState(old?.stars ?? [0, 0, 0, 0, 0])
  const [body, set] = useState(old?.text ?? '')
  if (own === id || s.role === 'admin') return null
  return (
    <div className="mt-3">
      {!open ? (
        <button className="secondary" onClick={() => toggle(true)}>
          {old ? 'Ваша оценка · ' + average(old.stars).toFixed(1) : 'Оценить и оставить отзыв'}
        </button>
      ) : (
        <form
          className="stack rounded-card bg-page p-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (stars.includes(0)) return
            save({
              reviews: [
                { from: own, to: id, text: body.trim(), stars, at: Date.now() },
                ...s.reviews.filter((r) => r !== old),
              ],
              notices: notify(id, 'Новая оценка в профиле', '/profile'),
            })
            void client.invalidateQueries()
            toggle(false)
          }}
        >
          {qualities(id).map((label, i) => (
            <div key={label} className="row justify-between">
              <span>{label}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    className="grid size-9 place-items-center text-gold"
                    aria-label={label + ' · ' + n}
                    aria-pressed={stars[i] === n}
                    type="button"
                    key={n}
                    onClick={() => setStars(stars.map((v, j) => (i === j ? n : v)))}
                  >
                    <Star size={22} fill={n <= stars[i] ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          <label>
            {s.role === 'mentor' ? 'Рекомендация' : 'Отзыв'}
            <textarea rows={3} maxLength={1000} value={body} onChange={(e) => set(e.target.value)} />
          </label>
          <div className="row">
            <button className="primary" disabled={stars.includes(0)}>
              Сохранить
            </button>
            <button className="muted-action" type="button" onClick={() => toggle(false)}>
              Отмена
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
