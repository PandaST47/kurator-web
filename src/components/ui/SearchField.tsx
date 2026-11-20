import { Search, X } from 'lucide-react'
import { useRef } from 'react'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
}

/** Компонент «Поиск»: пустое поле, песочная рамка в фокусе, крестик очистки, когда есть текст */
export function SearchField({ value, onChange, label, placeholder = 'Поиск по имени или навыку' }: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex h-12 items-center gap-5 rounded-full border border-transparent bg-card pr-4 pl-[25px] transition-colors focus-within:border-focus">
      <Search className="size-[18px] shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] font-light text-ink caret-ink outline-none placeholder:text-placeholder [&::-webkit-search-cancel-button]:appearance-none"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && onChange('')}
      />
      {value && (
        <button
          type="button"
          className="-my-2 grid size-8 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-tag"
          aria-label="Очистить поиск"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
        >
          <X className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
