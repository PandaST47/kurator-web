import { useDeferredValue, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { StudentShort } from '@/api/types'
import { cn } from '@/lib/cn'
import { useStudentSearch } from './queries'

interface StudentSearchProps {
  /** Кто уже в команде или в списке — их в результатах не показываем */
  excludeIds: string[]
  onPick: (student: StudentShort) => void
  /** Esc закрывает только поиск, а не окно, внутри которого он открыт */
  onClose: () => void
  className?: string
}

/**
 * Всплывающее «Добавить участника» с поиском по ФИО или группе (Frame 131).
 * Открывается из окна команды и с кнопки «Добавить участника» над карточками. Выбор — мышью или стрелками и Enter.
 */
export function StudentSearch({ excludeIds, onPick, onClose, className }: StudentSearchProps) {
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0)
  const deferredSearch = useDeferredValue(search)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const results = useStudentSearch(deferredSearch, excludeIds)
  const options = deferredSearch.trim() ? (results.data ?? []) : []

  useEffect(() => inputRef.current?.focus(), [])

  const pick = (student: StudentShort) => {
    onPick(student)
    setSearch('')
    setActive(0)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!options.length) return
      setActive((index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (options[active]) pick(options[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }
  }

  return (
    <div
      className={cn(
        'z-20 w-[min(396px,calc(100vw-2rem))] rounded-[20px] bg-page px-[27px] pt-6 pb-5 text-left shadow-[0_8px_24px_-6px_rgb(26_46_36/0.3)]',
        className,
      )}
    >
      <p className="text-[20px] leading-7">Добавить участника</p>
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded={options.length > 0}
        aria-controls={listId}
        aria-activedescendant={options[active] ? `${listId}-${options[active].id}` : undefined}
        aria-label="ФИО или группа"
        className="mt-4 h-12 w-full rounded-full border border-focus bg-page px-5 text-[17px] outline-none"
        placeholder="ФИО или группа"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Найденные студенты" className="mt-3 max-h-[160px] overflow-y-auto">
        {options.map((student, index) => (
          <li
            key={student.id}
            id={`${listId}-${student.id}`}
            role="option"
            aria-selected={index === active}
            className={cn(
              'cursor-pointer truncate rounded-md px-3 py-1 text-[16px] leading-6',
              index === active ? 'bg-card' : 'hover:bg-card',
            )}
            onMouseEnter={() => setActive(index)}
            // mousedown, а не click: поле не теряет фокус, список не схлопывается до выбора
            onMouseDown={(event) => {
              event.preventDefault()
              pick(student)
            }}
          >
            {student.fullName} {student.group}
          </li>
        ))}
      </ul>
      {deferredSearch.trim() && results.isSuccess && options.length === 0 && (
        <p className="px-3 py-1 text-[15px] text-ink-muted">Никого не нашли</p>
      )}
    </div>
  )
}
