import { useQuery } from '@tanstack/react-query'

export interface SessionStats {
  sessionId: string
  totalTokens: number
  promptTokens: number
  completionTokens: number
  estimatedCost: number
  modelUsed: string
}

// 模拟 API 调用
const fetchSessionStats = async (sessionId: string | null): Promise<SessionStats | null> => {
  if (!sessionId) return null
  
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // 模拟数据 - 基于 sessionId 生成一些变化
  const seed = sessionId.split('-')[0] || '1'
  const multiplier = parseInt(seed, 36) % 10 + 1
  
  return {
    sessionId,
    totalTokens: 1247 * multiplier,
    promptTokens: 523 * multiplier,
    completionTokens: 724 * multiplier,
    estimatedCost: 0.0062 * multiplier,
    modelUsed: 'Claude 3.5 Sonnet',
  }
}

export function useSessionStats(sessionId: string | null) {
  const query = useQuery({
    queryKey: ['sessionStats', sessionId],
    queryFn: () => fetchSessionStats(sessionId),
    enabled: !!sessionId,
    refetchInterval: 10000, // 每 10 秒刷新一次
  })

  return {
    stats: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  }
}
