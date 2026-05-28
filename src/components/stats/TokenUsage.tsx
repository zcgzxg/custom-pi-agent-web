import { FC } from 'react'
import { useSessionStore } from '@/stores/sessionStore'
import { useSessionStats } from '@/hooks/useSessionStats'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib'
import { Coins, Hash, ArrowUp, ArrowDown, Loader2 } from 'lucide-react'

interface TokenUsageProps {
  className?: string
  compact?: boolean
}

/**
 * Token 用量统计组件
 * 显示当前会话的 Token 使用情况和预估成本
 */
export const TokenUsage: FC<TokenUsageProps> = ({
  className,
  compact = false,
}) => {
  const { activeSessionId } = useSessionStore()
  const { stats, isLoading } = useSessionStats(activeSessionId)

  // 格式化数字
  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`
    }
    return num.toString()
  }

  // 格式化成本
  const formatCost = (cost: number): string => {
    return `$${cost.toFixed(4)}`
  }

  // 加载状态
  if (isLoading) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 text-muted-foreground',
          compact ? 'text-xs' : 'text-sm',
          className
        )}
      >
        <Loader2 className="h-3 w-3 animate-spin" />
        <span>加载中...</span>
      </div>
    )
  }

  // 无活动会话
  if (!activeSessionId || !stats) {
    return compact ? null : (
      <div
        className={cn(
          'flex items-center gap-2 text-muted-foreground',
          'text-xs',
          className
        )}
      >
        <Hash className="h-3 w-3" />
        <span>无活动会话</span>
      </div>
    )
  }

  // 紧凑模式 - 仅显示总 Token 数
  if (compact) {
    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Token 用量</span>
          <Badge variant="secondary" className="text-[10px]">
            {formatNumber(stats.totalTokens)}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">预估成本</span>
          <span className="text-xs font-medium text-primary">
            {formatCost(stats.estimatedCost)}
          </span>
        </div>
      </div>
    )
  }

  // 完整模式
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-3 py-1.5 rounded-lg',
        'bg-secondary/50 border border-border/50',
        className
      )}
    >
      {/* Token 统计 */}
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
          <Hash className="h-3.5 w-3.5 text-primary" />
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground leading-none">Token</span>
          <span className="text-xs font-medium leading-tight">
            {formatNumber(stats.totalTokens)}
          </span>
        </div>
      </div>

      {/* 分隔线 */}
      <div className="h-6 w-px bg-border" />

      {/* 输入 Token */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1">
          <ArrowUp className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">输入</span>
        </div>
        <span className="text-xs font-medium leading-tight">
          {formatNumber(stats.promptTokens)}
        </span>
      </div>

      {/* 分隔线 */}
      <div className="h-6 w-px bg-border" />

      {/* 输出 Token */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1">
          <ArrowDown className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground">输出</span>
        </div>
        <span className="text-xs font-medium leading-tight">
          {formatNumber(stats.completionTokens)}
        </span>
      </div>

      {/* 分隔线 */}
      <div className="h-6 w-px bg-border" />

      {/* 预估成本 */}
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
          <Coins className="h-3.5 w-3.5 text-primary" />
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-muted-foreground leading-none">预估</span>
          <span className="text-xs font-medium text-primary leading-tight">
            {formatCost(stats.estimatedCost)}
          </span>
        </div>
      </div>
    </div>
  )
}
