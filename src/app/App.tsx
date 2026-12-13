import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { syncWorkspace } from '@/api/mock/workspace'
import { refreshCollections } from '@/api/mock/server'
import { RouterProvider } from 'react-router'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
})

syncWorkspace(() => {
  refreshCollections()
  void queryClient.invalidateQueries()
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
