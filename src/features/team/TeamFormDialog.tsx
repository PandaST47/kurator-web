import { Plus, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { StudentShort, Team } from '@/api/types'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useStudentProfile } from '@/features/student/queries'
import { cn } from '@/lib/cn'
import { useCreateTeam, useDeleteTeam, useUpdateTeam } from './queries'
import { StudentSearch } from './StudentSearch'

/** В команде проекта до пяти человек, считая тимлида, — ограничение из макета «Состав команды (3/5)» */
export const MAX_TEAM_SIZE = 5

interface FormValues {
  name: string
  project: string
  teamprojectUrl: string
}

interface TeamFormDialogProps {
  open: boolean
  onClose: () => void
  /** Есть команда — окно «Редактировать команду» (195-1741), нет — «Создать команду» */
  team?: Team | null
  /** Одиночный проект (183-1802): «Состав команды (1/1)», кнопки «Добавить» нет */
  solo?: boolean
}

/**
 * Окно команды 1140 × 648: «Создать команду» (Frame 130, 131), «Одиночный проект» и «Редактировать команду».
 * Обязательно только название: проект и ссылку на Тимпроджект, как подсказывает макет, можно заполнить позже.
 */
export function TeamFormDialog({ open, onClose, team = null, solo = team?.solo ?? false }: TeamFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const { data: me } = useStudentProfile()
  const createTeam = useCreateTeam()
  const updateTeam = useUpdateTeam()
  const deleteTeam = useDeleteTeam()
  const save = team ? updateTeam : createTeam
  const [members, setMembers] = useState<(StudentShort & { invited?: boolean })[]>([])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: '', project: '', teamprojectUrl: '' } })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      // При каждом открытии — свежие значения команды, а не то, что осталось от прошлой правки
      reset({ name: team?.name ?? '', project: team?.project ?? '', teamprojectUrl: team?.teamprojectUrl ?? '' })
      setMembers(team?.members.filter((member) => member.id !== me?.id) ?? [])
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, team, me?.id, reset])

  const close = () => {
    setConfirmDelete(false)
    createTeam.reset()
    updateTeam.reset()
    deleteTeam.reset()
    onClose()
  }

  const submit = handleSubmit((values) => {
    const draft = { ...values, memberIds: members.map((member) => member.id) }
    if (team) updateTeam.mutate(draft, { onSuccess: close })
    else createTeam.mutate({ ...draft, solo }, { onSuccess: close })
  })

  // Пока нет названия, кнопка бледная, как в макете «Одиночный проект»
  const nameFilled = useWatch({ control, name: 'name' }).trim().length > 0

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="dialog-pop mx-auto mt-[clamp(1rem,15.6vh,161px)] w-[min(1140px,calc(100vw-2rem))] max-w-none overflow-visible rounded-[24px] bg-page p-0 text-ink shadow-[0_24px_48px_-24px_rgb(26_46_36/0.35)] backdrop:bg-overlay"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <form onSubmit={submit} noValidate className="px-6 pt-10 pb-8 sm:px-[60px] sm:pt-[44px] sm:pb-[44px]">
        <h2 id={titleId} className="text-[24px] leading-8 font-bold text-black">
          {team ? 'Редактировать команду' : 'Создать команду'}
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
                  placeholder={team ? 'Название проекта' : 'Название проекта (можно заполнить позже)'}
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
                  placeholder={team ? 'Ссылка на teamproject' : 'Ссылка на teamproject (можно заполнить позже)'}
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

          <MembersPicker me={me} members={members} onChange={setMembers} limit={solo ? 1 : MAX_TEAM_SIZE} />
        </div>

        {save.isError && (
          <p role="alert" className="mt-6 text-[16px] text-danger">
            {save.error.message}
          </p>
        )}

        <div className="mt-[46px] flex flex-wrap items-center justify-end gap-4">
          {team && (
            <button
              type="button"
              className="mr-auto h-[38px] rounded-full border-[1.5px] border-danger px-6 text-[16px] font-bold text-danger transition-colors hover:bg-danger/8 active:bg-danger/15"
              onClick={() => setConfirmDelete(true)}
            >
              Удалить команду
            </button>
          )}
          <button
            type="button"
            className="h-[38px] rounded-full border-[1.5px] border-accent px-6 text-[16px] font-bold text-accent transition-colors hover:bg-mint active:bg-header"
            onClick={close}
          >
            Отмена
          </button>
          <button
            type="submit"
            className={cn(
              'h-[38px] rounded-full px-6 text-[16px] font-bold text-white transition-colors disabled:cursor-progress',
              nameFilled ? 'bg-accent hover:bg-accent-hover active:bg-accent-active' : 'bg-accent-disabled',
            )}
            disabled={save.isPending}
            aria-busy={save.isPending}
          >
            {save.isPending ? 'Сохраняем…' : team ? 'Сохранить' : 'Создать команду'}
          </button>
        </div>
      </form>

      {team && (
        <ConfirmDialog
          open={confirmDelete}
          title={`Удалить команду «${team.name}»?`}
          text="Участники и приглашённые увидят пустой раздел «Моя команда». Вернуть команду не получится."
          confirmLabel="Удалить"
          tone="danger"
          pending={deleteTeam.isPending}
          error={deleteTeam.error?.message}
          onConfirm={() => deleteTeam.mutate(undefined, { onSuccess: close })}
          onClose={() => setConfirmDelete(false)}
        />
      )}
    </dialog>
  )
}

const inputClass =
  'h-12 w-full rounded-full border border-transparent bg-card px-6 text-[16px] font-light text-ink caret-ink outline-none transition-colors placeholder:text-placeholder focus:border-focus aria-invalid:border-danger'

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
        <p id={errorId} className="mt-2 pl-6 text-[14px] text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

interface MembersPickerProps {
  me: { id: string; fullName: string; group: string } | undefined
  members: (StudentShort & { invited?: boolean })[]
  onChange: (members: StudentShort[]) => void
  limit: number
}

/** «Состав команды (N/5)»: вы, участники с крестиком и всплывающий поиск однокурсника */
function MembersPicker({ me, members, onChange, limit }: MembersPickerProps) {
  const [adding, setAdding] = useState(false)
  const titleId = useId()
  const total = members.length + 1
  const full = total >= limit

  return (
    <section className="relative" aria-labelledby={titleId}>
      <div className="flex min-h-9 items-center justify-between">
        <h3 id={titleId} className="text-[20px] leading-7 font-medium">
          Состав команды ({total}/{limit})
        </h3>
        {limit > 1 && (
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
        )}
      </div>

      <ul className="mt-[18px] flex flex-col gap-[10px] text-[18px] leading-[25px]">
        {me && (
          <li>
            {me.fullName} {me.group} <span className="text-ink-muted">(Вы)</span>
          </li>
        )}
        {members.map((member) => (
          <li key={member.id} className="flex items-start justify-between gap-3">
            <span>
              {member.fullName} {member.group}
              {member.invited && <span className="text-ink-muted"> · ждёт ответа</span>}
            </span>
            <button
              type="button"
              className="-my-1 grid size-8 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-card"
              aria-label={`Убрать из команды: ${member.fullName}`}
              onClick={() => onChange(members.filter((item) => item.id !== member.id))}
            >
              <X className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {adding && (
        <StudentSearch
          className="absolute top-[46px] right-0"
          excludeIds={[...(me ? [me.id] : []), ...members.map((member) => member.id)]}
          onPick={(student) => {
            onChange([...members, student])
            if (total + 1 >= limit) setAdding(false)
          }}
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  )
}
