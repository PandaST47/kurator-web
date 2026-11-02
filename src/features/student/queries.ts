import { useQuery } from '@tanstack/react-query'
import { fetchStudentProfile } from '@/api/client'

export function useStudentProfile() {
  return useQuery({ queryKey: ['student', 'me'], queryFn: fetchStudentProfile, staleTime: Infinity })
}
