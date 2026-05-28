import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/stores/sessionStore'
import type { Session } from '@/stores/sessionStore'

// 模拟 API 调用 - 实际项目中将替换为真实 API
const fetchSessions = async (): Promise<Session[]> => {
  // 模拟网络延迟
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  // 返回模拟数据
  return [
    {
      id: '1',
      name: '关于 React 的讨论',
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000 * 1,
      messageCount: 12,
    },
    {
      id: '2',
      name: '项目架构设计',
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 3,
      messageCount: 8,
    },
    {
      id: '3',
      name: 'API 设计规范',
      createdAt: Date.now() - 86400000 * 10,
      updatedAt: Date.now() - 86400000 * 7,
      messageCount: 24,
    },
    {
      id: '4',
      name: '代码审查会话',
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 1800000,
      messageCount: 3,
    },
  ]
}

const createSession = async (name: string): Promise<Session> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  return {
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messageCount: 0,
  }
}

const deleteSessionApi = async (_id: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 200))
}

export function useSessions() {
  const queryClient = useQueryClient()
  const { setSessions, addSession, removeSession } = useSessionStore()

  const query = useQuery<Session[], Error>({
    queryKey: ['sessions'],
    queryFn: fetchSessions,
  })

  // 使用 useEffect 同步数据到 store
  const sessions = query.data ?? []
  if (sessions.length > 0) {
    setSessions(sessions)
  }

  const createMutation = useMutation<Session, Error, string>({
    mutationFn: createSession,
    onSuccess: (newSession) => {
      addSession(newSession)
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
    },
  })

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: deleteSessionApi,
    onSuccess: (_, id) => {
      removeSession(id)
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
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
