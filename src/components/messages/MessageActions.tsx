/**
 * MessageActions 组件
 * 
 * 提供消息操作控件，支持：
 * - 复制消息文本
 * - 重试/重新生成（如果运行时支持）
 * - 悬停显示，默认隐藏
 * - 每个操作的工具提示
 */

import { FC, useState, useCallback } from 'react'
import { Copy, RefreshCw, Check } from 'lucide-react'
import { cn } from '@/lib'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/Tooltip'

export interface MessageActionsProps {
  /** 消息内容（用于复制） */
  content: string
  /** 是否支持重试/重新生成 */
  canRetry?: boolean
  /** 重试回调函数 */
  onRetry?: () => void
  /** 是否正在重试中 */
  isRetrying?: boolean
  /** 自定义类名 */
  className?: string
  /** 可见性控制（用于父组件控制悬停状态） */
  visible?: boolean
}

/**
 * 消息操作组件
 * 
 * 显示复制和重试按钮，默认在悬停时显示
 */
export const MessageActions: FC<MessageActionsProps> = ({
  content,
  canRetry = false,
  onRetry,
  isRetrying = false,
  className,
  visible = true,
}) => {
  const [copied, setCopied] = useState(false)

  // 复制消息内容
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('复制失败:', error)
    }
  }, [content])

  // 处理重试
  const handleRetry = useCallback(() => {
    if (onRetry && !isRetrying) {
      onRetry()
    }
  }, [onRetry, isRetrying])

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className={cn(
          'flex items-center gap-1',
          'opacity-0 group-hover:opacity-100',
          'transition-opacity duration-200',
          visible && 'opacity-100',
          className
        )}
      >
        {/* 复制按钮 */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleCopy}
              className={cn(
                'p-1.5 rounded-md',
                'text-muted-foreground hover:text-foreground',
                'hover:bg-accent',
                'transition-colors duration-200',
                'focus:outline-none focus:ring-1 focus:ring-ring'
              )}
              aria-label={copied ? '已复制' : '复制文本'}
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p className="text-xs">{copied ? '已复制' : '复制文本'}</p>
          </TooltipContent>
        </Tooltip>

        {/* 重试/重新生成按钮 */}
        {canRetry && onRetry && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleRetry}
                disabled={isRetrying}
                className={cn(
                  'p-1.5 rounded-md',
                  'text-muted-foreground hover:text-foreground',
                  'hover:bg-accent',
                  'transition-colors duration-200',
                  'focus:outline-none focus:ring-1 focus:ring-ring',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
                aria-label={isRetrying ? '重新生成中...' : '重新生成'}
              >
                <RefreshCw
                  className={cn(
                    'h-4 w-4',
                    isRetrying && 'animate-spin'
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs">
                {isRetrying ? '重新生成中...' : '重新生成'}
              </p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  )
}

export default MessageActions
