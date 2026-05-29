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
    body: JSON.stringify({}),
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

const fetchMessagesApi = async (sessionId: string, token: string | null) => {
  const response = await fetch(`/api/sessions/${sessionId}/messages`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch messages: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

export function useSessions() {
  const queryClient = useQueryClient()
  const { addSession, removeSession } = useSessionStore()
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
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  const sessions = query.data ?? []

  const createMutation = useMutation<Session, Error, void>({
    mutationFn: createSessionWithToken,
    onSuccess: (newSession) => {
      addSession(newSession)
      queryClient.setQueryData(['sessions', token], (old: Session[] | undefined) => {
        return old ? [newSession, ...old] : [newSession]
      })
    },
    onError: (error) => {
      console.error('[useSessions] Failed to create session:', error)
    },
  })

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteSessionWithToken,
    onSuccess: (_, id) => {
      removeSession(id)
      queryClient.setQueryData(['sessions', token], (old: Session[] | undefined) => {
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

export async function switchSession(sessionId: string) {
  const token = useAuthStore.getState().token
  const { setActiveSession: setSessionActive } = useSessionStore.getState()

  const response = await fetch(`/api/sessions/${sessionId}/switch`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) {
    throw new Error(`Failed to switch session: ${response.status} ${response.statusText}`)
  }

  setSessionActive(sessionId)
  return response.json()
}

export async function loadSessionMessages(sessionId: string) {
  const token = useAuthStore.getState().token
  return fetchMessagesApi(sessionId, token)
}
