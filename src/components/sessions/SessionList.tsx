import { FC, useMemo } from 'react'
import { useSessionStore } from '@/stores/sessionStore'
import { useSessions } from '@/hooks/useSessions'
import { SessionItem } from './SessionItem'
import { EmptyState } from './EmptyState'
import { LoadingSkeleton } from './LoadingSkeleton'
import { cn } from '@/lib'

interface SessionListProps {
  className?: string
}

/**
 * 会话列表组件
 * 显示过滤后的会话列表，支持加载状态、错误状态和空状态
 */
export const SessionList: FC<SessionListProps> = ({ className }) => {
  const { sessions: storeSessions, activeSessionId, searchQuery } = useSessionStore()
  const { sessions: querySessions, isLoading, isError, error } = useSessions()

  // 使用 TanStack Query 的数据或 store 中的数据
  const sessions = Array.isArray(querySessions) && querySessions.length > 0 
    ? querySessions 
    : storeSessions

  // 根据搜索查询过滤会话
  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions
    
    const query = searchQuery.toLowerCase()
    return sessions.filter((session) =>
      session.name.toLowerCase().includes(query)
    )
  }, [sessions, searchQuery])

  // 按更新时间排序（最新的在前）
  const sortedSessions = useMemo(() => {
    return [...filteredSessions].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [filteredSessions])

  // 加载状态
  if (isLoading) {
    return <LoadingSkeleton count={5} className={className} />
  }

  // 错误状态
  if (isError) {
    return (
      <div className={cn('p-4 text-center', className)}>
        <div className="text-sm text-destructive">
          加载会话失败
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {error instanceof Error ? error.message : '请稍后重试'}
        </div>
      </div>
    )
  }

  // 空状态（无搜索查询时）
  if (sessions.length === 0) {
    return <EmptyState className={className} />
  }

  // 搜索无结果
  if (filteredSessions.length === 0 && searchQuery) {
    return (
      <div className={cn('p-8 text-center', className)}>
        <div className="text-sm text-muted-foreground">
          未找到包含 &quot;{searchQuery}&quot; 的会话
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-1', className)}>
      {sortedSessions.map((session) => (
        <SessionItem
          key={session.id}
          session={session}
          isActive={session.id === activeSessionId}
        />
      ))}
    </div>
  )
}
