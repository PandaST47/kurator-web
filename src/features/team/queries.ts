import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  answerInvitation,
  completeProject,
  createTeam,
  deleteTeam,
  fetchTeamState,
  findStudents,
  inviteMember,
  leaveTeam,
  rateMember,
  removeMember,
  transferLead,
  updateTeam,
} from '@/api/client'
import type { TeamState } from '@/api/types'

const teamKey = ['team', 'me'] as const

/** Пока кто-то не ответил на приглашение, раз в 4 секунды спрашиваем сервер — карточка обновится сама */
const INVITE_POLL_MS = 4000

export function useTeamState() {
  return useQuery({
    queryKey: teamKey,
    queryFn: fetchTeamState,
    refetchInterval: (query) =>
      query.state.data?.team?.members.some((member) => member.invited) ? INVITE_POLL_MS : false,
  })
}

export function useStudentSearch(search: string, excludeIds: string[]) {
  return useQuery({
    queryKey: ['students', search, excludeIds],
    queryFn: () => findStudents(search, excludeIds),
    enabled: search.trim().length > 0,
    placeholderData: keepPreviousData,
  })
}

/** Все изменения команды возвращают новое состояние раздела — кладём его в кэш без повторного запроса */
function useTeamMutation<TVariables = void>(mutationFn: (variables: TVariables) => Promise<TeamState>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (state) => queryClient.setQueryData<TeamState>(teamKey, state),
  })
}

export const useCreateTeam = () => useTeamMutation(createTeam)
export const useUpdateTeam = () => useTeamMutation(updateTeam)
export const useInviteMember = () => useTeamMutation(inviteMember)
export const useRemoveMember = () => useTeamMutation(removeMember)
export const useTransferLead = () => useTeamMutation(transferLead)
export const useCompleteProject = () => useTeamMutation(completeProject)
export const useDeleteTeam = () => useTeamMutation(deleteTeam)
export const useLeaveTeam = () => useTeamMutation(leaveTeam)
export const useRateMember = () =>
  useTeamMutation(({ studentId, score }: { studentId: string; score: number }) => rateMember(studentId, score))
export const useAnswerInvitation = () =>
  useTeamMutation(({ invitationId, accept }: { invitationId: string; accept: boolean }) =>
    answerInvitation(invitationId, accept),
  )
