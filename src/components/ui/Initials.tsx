/** Заглушка вместо фото, пока куратор или студент его не загрузил: две буквы на бежевом фоне */
export function Initials({ name }: { name: string }) {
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
