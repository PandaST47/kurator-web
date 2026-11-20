import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { MENU_ITEMS, NAV_ITEMS } from '@/app/navigation'
import { BurgerIcon, CoinIcon } from '@/components/ui/icons'
import { useStudentProfile } from '@/features/student/queries'
import { cn } from '@/lib/cn'

/*
  Шапка макета: 58 px, мятный фон (с ноября 2026 — #DCE5DE). На 1920 px меню начинается с x = 657, поэтому отступ меню
  задан от ширины окна и упирается в 499 px — так раскладка совпадает с макетом и не ломается уже.
*/
export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: student } = useStudentProfile()

  return (
    <header className="relative z-20 bg-header text-ink-nav">
      <div className="mx-auto flex h-[58px] max-w-[1920px] items-center px-4 sm:px-8">
        <button
          type="button"
          className="-m-2.5 grid place-items-center rounded-lg p-2.5"
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <BurgerIcon />
        </button>

        <Link
          to="/"
          className="ml-[43px] rounded text-[24px] leading-8 font-extrabold"
          aria-label="Куратор — на главную"
        >
          Лого
        </Link>

        <nav aria-label="Разделы" className="ml-[clamp(2.5rem,26vw,499px)] hidden xl:block">
          <ul className="flex gap-[clamp(2rem,5.26vw,101px)] text-[20px] leading-7">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded underline-offset-[6px] transition-colors hover:text-accent hover:underline',
                      isActive && 'text-accent underline',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center">
          <p className="flex items-center gap-2 text-[24px] leading-8">
            <span className="sr-only">Баллы:</span>
            {student?.coins ?? '—'}
            <CoinIcon />
          </p>
          <button type="button" className="ml-6 size-11 overflow-hidden rounded-full" aria-label="Профиль">
            {student && <img src={student.photo} alt="" className="size-full object-cover" width={44} height={44} />}
          </button>
        </div>
      </div>

      <nav
        id="main-menu"
        aria-label="Меню"
        hidden={!menuOpen}
        className="absolute inset-x-0 top-full border-t border-forest/10 bg-header shadow-[0_12px_24px_-12px_rgb(26_46_36/0.25)]"
      >
        <ul className="mx-auto flex max-w-[1920px] flex-col px-4 py-3 sm:px-8">
          <li>
            <NavLink to="/" end onClick={() => setMenuOpen(false)} className={menuLinkClass}>
              Подбор куратора
            </NavLink>
          </li>
          {[...NAV_ITEMS, ...MENU_ITEMS].map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} onClick={() => setMenuOpen(false)} className={menuLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

const menuLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn('flex min-h-11 items-center rounded-lg px-3 text-[18px] hover:bg-page', isActive && 'font-bold text-accent')
