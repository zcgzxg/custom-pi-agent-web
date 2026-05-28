import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/stores/sessionStore'
import type { Session } from '@/stores/sessionStore'

const fetchSessions = async (): Promise<Session[]> => {
  const response = await fetch('/api/sessions')
  if (!response.ok) {
    throw new Error(`Failed to fetch sessions: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

const createSession = async (name: string): Promise<Session> => {
  const response = await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!response.ok) {
    throw new Error(`Failed to create session: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

const deleteSessionApi = async (id: string): Promise<void> => {
  const response = await fetch(`/api/sessions/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    throw new Error(`Failed to delete session: ${response.status} ${response.statusText}`)
  }
}

export function useSessions() {
  const queryClient = useQueryClient()
  const { addSession, removeSession } = useSessionStore()

  const query = useQuery<Session[], Error>({
    queryKey: ['sessions'],
    queryFn: fetchSessions,
    // 禁用自动 refetch，防止无限循环
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  const sessions = query.data ?? []

  const createMutation = useMutation<Session, Error, string>({
    mutationFn: createSession,
    onSuccess: (newSession) => {
      addSession(newSession)
      // 直接更新 query 缓存，而不是 invalidate
      queryClient.setQueryData(['sessions'], (old: Session[] | undefined) => {
        return old ? [newSession, ...old] : [newSession]
      })
    },
  })

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteSessionApi,
    onSuccess: (_, id) => {
      removeSession(id)
      // 直接更新 query 缓存，而不是 invalidate
      queryClient.setQueryData(['sessions'], (old: Session[] | undefined) => {
        return old ? old.filter((s) => s.id !== id) : []
      })
    },
  })

  return {
    sessions,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    createSession: createMutation.mutate,
    deleteSession: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
