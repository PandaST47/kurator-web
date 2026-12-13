import { createBrowserRouter, Link, Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Header } from '@/components/layout/Header'
import { StudentHomePage } from '@/pages/StudentHomePage'
import { homes } from './navigation'
import { useWorkspace, type Role } from '@/api/mock/workspace'

const allowed: Record<string, Role[]> = {
  student: ['student'],
  mentor: ['mentor'],
  admin: ['admin'],
  shared: ['student', 'mentor'],
}
function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <Header key={pathname} />
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
function Access({ group }: { group: string }) {
  const { role } = useWorkspace()
  return allowed[group].includes(role) ? <Outlet /> : <Navigate replace to={homes[role]} />
}
function Missing() {
  const { role } = useWorkspace()
  return (
    <main className="workspace">
      <h1>Страница не найдена</h1>
      <Link className="primary" to={homes[role]}>
        На главную
      </Link>
    </main>
  )
}
export const router = createBrowserRouter([
  {
    element: <Layout />,
    hydrateFallbackElement: <div className="min-h-dvh bg-page" />,
    children: [
      {
        element: <Access group="student" />,
        children: [
          { index: true, element: <StudentHomePage /> },
          { path: 'team', lazy: async () => ({ Component: (await import('@/pages/TeamPage')).TeamPage }) },
          { path: 'applications', lazy: async () => ({ Component: (await import('@/pages/Requests')).Applications }) },
        ],
      },
      {
        element: <Access group="mentor" />,
        children: [
          { path: 'mentor', lazy: async () => ({ Component: (await import('@/pages/Requests')).Mentor }) },
          { path: 'students', lazy: async () => ({ Component: (await import('@/pages/Teams')).Teams }) },
        ],
      },
      {
        element: <Access group="admin" />,
        children: [
          { path: 'admin', lazy: async () => ({ Component: (await import('@/pages/Requests')).Admin }) },
          { path: 'teams', lazy: async () => ({ Component: (await import('@/pages/Teams')).Teams }) },
        ],
      },
      {
        element: <Access group="shared" />,
        children: [
          { path: 'calendar', lazy: async () => ({ Component: (await import('@/pages/Calendar')).Calendar }) },
          { path: 'notifications', lazy: async () => ({ Component: (await import('@/pages/Support')).Notifications }) },
          {
            path: 'favorites',
            lazy: async () => ({ Component: (await import('@/pages/FavoritesPage')).FavoritesPage }),
          },
        ],
      },
      { path: 'chat', lazy: async () => ({ Component: (await import('@/pages/Chat')).Chat }) },
      { path: 'support', lazy: async () => ({ Component: (await import('@/pages/Support')).Support }) },
      { path: 'profile', lazy: async () => ({ Component: (await import('@/pages/Profile')).Profile }) },
      { path: 'login', lazy: async () => ({ Component: (await import('@/pages/Login')).Login }) },
      { path: 'students/:studentId', lazy: async () => ({ Component: (await import('@/pages/Profile')).Profile }) },
      {
        path: 'curators/:curatorId',
        lazy: async () => ({ Component: (await import('@/pages/CuratorProfilePage')).CuratorProfilePage }),
      },
      { path: '*', element: <Missing /> },
    ],
  },
])
