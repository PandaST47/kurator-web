import { createBrowserRouter, Outlet } from 'react-router'
import { Header } from '@/components/layout/Header'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { StudentHomePage } from '@/pages/StudentHomePage'
import { MENU_ITEMS, NAV_ITEMS } from './navigation'

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}

/*
  Главная грузится сразу, остальные экраны — отдельными чанками при первом переходе:
  студент чаще всего открывает только ленту, и ему не нужен код команды и избранного.
*/
const READY: Record<string, () => Promise<{ Component: () => React.JSX.Element }>> = {
  '/favorites': () => import('@/pages/FavoritesPage').then((module) => ({ Component: module.FavoritesPage })),
  '/team': () => import('@/pages/TeamPage').then((module) => ({ Component: module.TeamPage })),
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    // Пока чанк экрана грузится при открытии по прямой ссылке, страница остаётся пустой — это доли секунды
    hydrateFallbackElement: <div className="min-h-dvh bg-page" />,
    children: [
      { index: true, element: <StudentHomePage /> },
      ...[...NAV_ITEMS, ...MENU_ITEMS].map((item) =>
        READY[item.to]
          ? { path: item.to, lazy: READY[item.to] }
          : { path: item.to, element: <ComingSoonPage title={item.label} /> },
      ),
      {
        path: 'curators/:curatorId',
        lazy: () => import('@/pages/CuratorProfilePage').then((module) => ({ Component: module.CuratorProfilePage })),
      },
      // Профиля студента в макете ещё нет — «Открыть профиль» на карточке участника ведёт сюда
      { path: 'students/:studentId', element: <ComingSoonPage title="Профиль студента" /> },
      { path: '*', element: <ComingSoonPage title="Страница не найдена" /> },
    ],
  },
])
