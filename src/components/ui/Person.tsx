import { Link } from 'react-router'
import { curators } from '@/api/mock/data'
import { account, myId, personName, students, useWorkspace, shortName } from '@/api/mock/workspace'
export function Avatar({ id }: { id: string }) {
  const { role } = useWorkspace()
  const img =
    curators.find((c) => c.id === id)?.photo ??
    (role !== 'mentor' && (!account || id !== myId) ? students.find((p) => p.id === id)?.photo : null)
  return (
    <span className="avatar" aria-hidden="true">
      {img ? <img className="size-full object-cover" src={img} alt="" /> : personName(id)[0]}
    </span>
  )
}
export function personPath(id: string) {
  return id.startsWith('s-') ? '/students/' + id : '/curators/' + id
}
export function Person({ id, caption }: { id: string; caption?: string }) {
  return (
    <Link className="flex min-w-0 items-center gap-3 hover:text-accent" to={personPath(id)}>
      <Avatar id={id} />
      <span className="min-w-0">
        <strong className="block text-lg">{shortName(personName(id))}</strong>
        {caption && <span className="subtle block">{caption}</span>}
      </span>
    </Link>
  )
}
