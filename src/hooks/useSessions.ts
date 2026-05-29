import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/stores/sessionStore'
import { useAuthStore } from '@/stores/authStore'
import type { Session } from '@/stores/sessionStore'

const fetchSessionList = async (token: string | null): Promise<Session[]> => {
  const response = await fetch('/api/sessions', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch sessions: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

const createSession = async (token: string | null): Promise<Session> => {
  const response = await fetch('/api/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) {
    throw new Error(`Failed to create session: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

const deleteSessionApi = async (id: string, token: string | null): Promise<void> => {
  const response = await fetch(`/api/sessions/${id}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to delete session: ${response.status} ${response.statusText}`)
  }
}

export function useSessions() {
  const queryClient = useQueryClient()
  const { addSession, removeSession, setActiveSession, activeSessionId } = useSessionStore()
  const { token } = useAuthStore()

  const fetchSessionsWithToken = async (): Promise<Session[]> => {
    return fetchSessionList(token)
  }

  const createSessionWithToken = async (): Promise<Session> => {
    return createSession(token)
  }

  const deleteSessionWithToken = async (id: string): Promise<void> => {
    return deleteSessionApi(id, token)
  }

  const query = useQuery<Session[], Error>({
    queryKey: ['sessions', token],
    queryFn: fetchSessionsWithToken,
    enabled: !!token,
    // 禁用自动 refetch，防止无限循环
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  const sessions = query.data ?? []

  // Auto-select the first session if none is active
  if (sessions.length > 0 && !activeSessionId) {
    setActiveSession(sessions[0].id)
  }

  const createMutation = useMutation<Session, Error, void>({
    mutationFn: createSessionWithToken,
    onSuccess: (newSession) => {
      addSession(newSession)
      // 直接更新 query 缓存，而不是 invalidate
      queryClient.setQueryData(['sessions'], (old: Session[] | undefined) => {
        return old ? [newSession, ...old] : [newSession]
      })
    },
  })

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteSessionWithToken,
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
