import { Plus, X } from 'lucide-react'
import { useDeferredValue, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import type { StudentShort } from '@/api/types'
import { useStudentProfile } from '@/features/student/queries'
import { cn } from '@/lib/cn'
import { useCreateTeam, useStudentSearch } from './queries'

/** В команде проекта до пяти человек, считая тимлида, — ограничение из макета «Состав команды (2/5)» */
const MAX_TEAM_SIZE = 5

interface FormValues {
  name: string
  project: string
  teamprojectUrl: string
}

interface CreateTeamDialogProps {
  open: boolean
  onClose: () => void
}

/**
 * Окно «Создать команду» (фреймы «Создание команды», Frame 130 и 131, 1160 × 648).
 * Обязательно только название: проект и ссылку на Тимпроджект, как подсказывает макет, можно заполнить позже.
 */
export function CreateTeamDialog({ open, onClose }: CreateTeamDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const { data: me } = useStudentProfile()
  const createTeam = useCreateTeam()
  const [members, setMembers] = useState<StudentShort[]>([])
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: '', project: '', teamprojectUrl: '' } })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const close = () => {
    reset()
    setMembers([])
    createTeam.reset()
    onClose()
  }

  const submit = handleSubmit((values) =>
    createTeam.mutate({ ...values, memberIds: members.map((member) => member.id) }, { onSuccess: close }),
  )

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="dialog-pop mx-auto mt-[clamp(1rem,15.6vh,161px)] w-[min(1160px,calc(100vw-2rem))] max-w-none overflow-visible rounded-[24px] bg-page p-0 text-ink shadow-[0_24px_48px_-24px_rgb(26_46_36/0.35)] backdrop:bg-overlay"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <form onSubmit={submit} noValidate className="px-6 pt-10 pb-8 sm:px-[60px] sm:pt-[52px] sm:pb-[44px]">
        <h2 id={titleId} className="text-[24px] leading-8 font-bold text-black">
          Создать команду
        </h2>

        <div className="mt-[52px] grid gap-x-[100px] gap-y-10 md:grid-cols-[500px_1fr]">
          <div className="flex flex-col gap-[38px]">
            <Field label="Название команды" required error={errors.name?.message}>
              {(id, describedBy) => (
                <input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errors.name)}
                  aria-required="true"
                  className={inputClass}
                  placeholder="Название команды"
                  autoComplete="off"
                  {...register('name', {
                    validate: (value) => value.trim().length > 0 || 'Придумайте название — без него команду не создать',
                    maxLength: { value: 40, message: 'Не длиннее 40 символов' },
                  })}
                />
              )}
            </Field>
            <Field label="Название проекта">
              {(id) => (
                <input
                  id={id}
                  className={inputClass}
                  placeholder="Название проекта (можно заполнить позже)"
                  autoComplete="off"
                  {...register('project')}
                />
              )}
            </Field>
            <Field label="Ссылка на teamproject" error={errors.teamprojectUrl?.message}>
              {(id, describedBy) => (
                <input
                  id={id}
                  type="url"
                  inputMode="url"
                  aria-describedby={describedBy}
                  aria-invalid={Boolean(errors.teamprojectUrl)}
                  className={inputClass}
                  placeholder="Ссылка на teamproject (можно заполнить позже)"
                  {...register('teamprojectUrl', {
                    validate: (value) =>
                      !value.trim() ||
                      /^https?:\/\/\S+\.\S+/.test(value.trim()) ||
                      'Ссылка должна начинаться с https://',
                  })}
                />
              )}
            </Field>
          </div>

          <MembersPicker me={me} members={members} onChange={setMembers} />
        </div>

        {createTeam.isError && (
          <p role="alert" className="mt-6 text-[16px] text-forecast-low">
            {createTeam.error.message}
          </p>
        )}

        <div className="mt-[46px] flex justify-end gap-4">
          <button
            type="button"
            className="h-[38px] rounded-full border-[1.5px] border-accent px-6 text-[16px] font-bold text-accent transition-colors hover:bg-mint active:bg-header"
            onClick={close}
          >
            Отмена
          </button>
          <button
            type="submit"
            className="h-[38px] rounded-full bg-accent px-6 text-[16px] font-bold text-white transition-colors hover:bg-accent-hover active:bg-accent-active disabled:cursor-progress disabled:opacity-80"
            disabled={createTeam.isPending}
            aria-busy={createTeam.isPending}
          >
            {createTeam.isPending ? 'Создаём…' : 'Создать команду'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

const inputClass =
  'h-12 w-full rounded-full border border-transparent bg-card px-6 text-[16px] font-light text-ink caret-ink outline-none transition-colors placeholder:text-placeholder focus:border-focus aria-invalid:border-forecast-low'

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  children: (id: string, describedBy: string | undefined) => ReactNode
}

function Field({ label, required, error, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="text-[20px] leading-7 font-medium">
        {label}
        {required && (
          <span className="text-accent" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      <div className="mt-[14px]">{children(id, error ? errorId : undefined)}</div>
      {error && (
        <p id={errorId} className="mt-2 pl-6 text-[14px] text-forecast-low">
          {error}
        </p>
      )}
    </div>
  )
}

interface MembersPickerProps {
  me: { id: string; fullName: string; group: string } | undefined
  members: StudentShort[]
  onChange: (members: StudentShort[]) => void
}

/** «Состав команды» и всплывающее «Добавить участника» с поиском по ФИО или группе (Frame 131) */
function MembersPicker({ me, members, onChange }: MembersPickerProps) {
  const [adding, setAdding] = useState(false)
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(0)
  const deferredSearch = useDeferredValue(search)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const total = members.length + 1
  const full = total >= MAX_TEAM_SIZE
  const results = useStudentSearch(
    deferredSearch,
    members.map((member) => member.id),
  )
  const options = deferredSearch.trim() ? (results.data ?? []) : []

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  const add = (student: StudentShort) => {
    onChange([...members, student])
    setSearch('')
    setActive(0)
    if (total + 1 >= MAX_TEAM_SIZE) setAdding(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!options.length) return
      setActive((index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (options[active]) add(options[active])
    } else if (event.key === 'Escape') {
      // Esc закрывает только поиск, а не всё окно
      event.preventDefault()
      event.stopPropagation()
      setAdding(false)
    }
  }

  return (
    <section className="relative" aria-labelledby={`${listId}-title`}>
      <div className="flex items-center justify-between">
        <h3 id={`${listId}-title`} className="text-[20px] leading-7 font-medium">
          Состав команды ({total}/{MAX_TEAM_SIZE})
        </h3>
        <button
          type="button"
          className="flex h-9 items-center gap-1 rounded-full px-2 text-[17px] text-ink-muted transition-colors hover:bg-card hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          disabled={full}
          aria-expanded={adding}
          onClick={() => setAdding((value) => !value)}
        >
          <Plus className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Добавить
        </button>
      </div>

      <ul className="mt-[18px] flex flex-col gap-[10px] text-[18px] leading-[25px]">
        {me && (
          <li>
            {me.fullName} {me.group} <span className="text-ink-muted">(Вы)</span>
          </li>
        )}
        {members.map((member) => (
          <li key={member.id} className="group flex items-start justify-between gap-3">
            <span>
              {member.fullName} {member.group}
            </span>
            <button
              type="button"
              className="-my-1 grid size-8 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-card hover:text-ink"
              aria-label={`Убрать из команды: ${member.fullName}`}
              onClick={() => onChange(members.filter((item) => item.id !== member.id))}
            >
              <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {adding && (
        <div className="absolute top-[46px] right-0 z-10 w-[min(396px,100%)] rounded-[20px] bg-page px-[27px] pt-6 pb-5 shadow-[0_8px_24px_-6px_rgb(26_46_36/0.3)]">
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
                  add(student)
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
      )}
    </section>
  )
}
