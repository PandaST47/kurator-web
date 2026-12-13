import { useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, ChevronDown, GraduationCap, UserRound, Check } from 'lucide-react'
import { navigation, homes } from '@/app/navigation'
import { BurgerIcon } from '@/components/ui/icons'
import { useDismiss } from '@/lib/useDismiss'
import { curators, student } from '@/api/mock/data'
import { account, actor, roles, save, useWorkspace, type Role } from '@/api/mock/workspace'

export function Header() {
  const s = useWorkspace()
  const [panel, setPanel] = useState('')
  const root = useRef<HTMLElement>(null)
  const nav = useNavigate()
  const client = useQueryClient()
  const close = () => setPanel('')
  useDismiss(root, !!panel, close)
  const who = actor(s)
  const items = navigation[s.role]
  const choose = (role: Role) => {
    save({ role })
    client.clear()
    close()
    void nav(homes[role])
  }
  const photo = s.role === 'student' && !account ? student.photo : curators.find((c) => c.id === who)?.photo
  return (
    <header ref={root} className="relative z-20 bg-header text-ink-nav">
      <div className="mx-auto flex h-[68px] max-w-[1920px] items-center justify-between gap-2 px-4 sm:px-[4vw]">
        <div className="flex items-center gap-3 sm:gap-6">
          <button
            type="button"
            aria-expanded={panel === 'nav'}
            aria-label={panel === 'nav' ? 'Закрыть меню' : 'Открыть меню'}
            className="grid size-10 place-items-center rounded-full hover:bg-page"
            onClick={() => setPanel(panel === 'nav' ? '' : 'nav')}
          >
            <BurgerIcon />
          </button>
          <Link
            onClick={close}
            aria-label="Куратор — на главную"
            className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-accent sm:text-[26px]"
            to={homes[s.role]}
          >
            <GraduationCap className="hidden sm:block" size={31} />
            Куратор
          </Link>
        </div>
        <nav aria-label="Разделы" className="hidden items-center gap-[2.3vw] text-[17px] font-semibold lg:flex">
          {items.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              onClick={close}
              className={({ isActive }) =>
                isActive ? 'font-extrabold text-accent underline underline-offset-8' : 'hover:text-accent'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          {s.role !== 'admin' && (
            <Link
              onClick={close}
              aria-label="Уведомления"
              className="grid size-10 place-items-center rounded-full hover:bg-page"
              to="/notifications"
            >
              <Bell size={21} />
            </Link>
          )}
          <button
            aria-label="Сменить роль"
            aria-expanded={panel === 'roles'}
            className="flex min-h-10 items-center gap-1 rounded-full px-1 text-sm font-bold hover:bg-page sm:px-3"
            onClick={() => setPanel(panel === 'roles' ? '' : 'roles')}
          >
            <span className="max-[365px]:hidden">{roles[s.role]}</span>
            <ChevronDown size={16} />
          </button>
          <Link
            aria-label="Профиль"
            onClick={close}
            to="/profile"
            className="grid size-10 place-items-center overflow-hidden rounded-full bg-page"
          >
            {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <UserRound size={19} />}
          </Link>
        </div>
      </div>
      {panel === 'nav' && (
        <nav aria-label="Меню" className="flyout left-4 sm:left-[4vw]">
          {(s.role === 'student' ? [['/', 'Подбор куратора'], ...items] : items)
            .concat([
              ['/profile', 'Мой профиль'],
              ...(s.role === 'admin'
                ? []
                : [
                    ['/support', 'Помощь администратора'],
                    ['/notifications', 'Уведомления'],
                  ]),
              ['/login', account ? 'Сменить аккаунт' : 'Вход и регистрация'],
            ])
            .map(([to, label]) => (
              <NavLink key={to} className="choice" onClick={close} to={to}>
                {label}
              </NavLink>
            ))}
        </nav>
      )}
      {panel === 'roles' && (
        <div className="flyout right-4 sm:right-[4vw]">
          <p className="px-3 py-2 text-sm text-ink-soft">Роль в демоверсии</p>
          {(Object.keys(roles) as Role[]).map((role) => (
            <button type="button" key={role} className="choice" onClick={() => choose(role)}>
              {roles[role]}
              {s.role === role && <Check size={18} />}
            </button>
          ))}
        </div>
      )}
    </header>
  )
}
