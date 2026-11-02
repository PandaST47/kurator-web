import { createBrowserRouter, Outlet } from 'react-router'
import { Header } from '@/components/layout/Header'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { StudentHomePage } from '@/pages/StudentHomePage'
import { NAV_ITEMS } from './navigation'

function Layout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <StudentHomePage /> },
      ...NAV_ITEMS.map((item) => ({ path: item.to, element: <ComingSoonPage title={item.label} /> })),
      { path: 'curators/:curatorId', element: <ComingSoonPage title="Полная карточка куратора" /> },
      { path: '*', element: <ComingSoonPage title="Страница не найдена" /> },
    ],
  },
])
