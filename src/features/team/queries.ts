import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { answerInvitation, createTeam, fetchTeamState, findStudents, leaveTeam } from '@/api/client'
import type { TeamState } from '@/api/types'

const teamKey = ['team', 'me'] as const

export function useTeamState() {
  return useQuery({ queryKey: teamKey, queryFn: fetchTeamState })
}

export function useStudentSearch(search: string, excludeIds: string[]) {
  return useQuery({
    queryKey: ['students', search, excludeIds],
    queryFn: () => findStudents(search, excludeIds),
    enabled: search.trim().length > 0,
    placeholderData: keepPreviousData,
  })
}

export function useCreateTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTeam,
    onSuccess: (team) => queryClient.setQueryData<TeamState>(teamKey, (state) => ({ invitations: [], ...state, team })),
  })
}

export function useAnswerInvitation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ invitationId, accept }: { invitationId: string; accept: boolean }) =>
      answerInvitation(invitationId, accept),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKey }),
  })
}

export function useLeaveTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: leaveTeam,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamKey }),
  })
}
