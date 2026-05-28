import { FC } from 'react'
import { User, Bot, MoreHorizontal, Copy, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib'
import type { Message, MessageStatus } from '@/shared/types'

interface MessageItemProps {
  message: Message
  onRetry?: (messageId: string) => void
  onCopy?: (content: string) => void
}

/**
 * 消息项组件
 * 
 * 特性：
 * - 用户消息：右对齐，独特的背景样式
 * - 助手消息：左对齐，带头像/图标
 * - 状态指示器：待处理（点）、流式（光标）、完成、已停止、失败
 * - 内容为纯文本（富文本渲染在任务 6.x 中实现）
 */
export const MessageItem: FC<MessageItemProps> = ({
  message,
  onRetry,
  onCopy,
}) => {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'

  return (
    <div
      className={cn(
        'group flex w-full gap-4 px-4 py-6',
        'transition-colors',
        isAssistant && 'bg-muted/30'
      )}
    >
      {/* 头像区域 */}
      <div className="flex shrink-0 flex-col">
        <div
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full',
            isUser
              ? 'bg-primary text-primary-foreground'
              : 'bg-accent text-accent-foreground'
          )}
        >
          {isUser ? (
            <User className="h-5 w-5" />
          ) : (
            <Bot className="h-5 w-5" />
          )}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 min-w-0">
        {/* 头部：角色名称 + 时间 */}
        <div className="mb-1 flex items-center gap-2">
          <span className="text-sm font-semibold">
            {isUser ? '你' : 'AI 助手'}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTime(message.createdAt)}
          </span>
          {/* 状态指示器 */}
          <StatusIndicator status={message.status} />
        </div>

        {/* 消息内容 - 纯文本占位 */}
        <div className="max-w-none">
          {message.content ? (
            <div className="whitespace-pre-wrap text-foreground">
              {message.content}
              {/* 流式光标效果 */}
              {message.status === 'streaming' && (
                <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-primary" />
              )}
            </div>
          ) : (
            /* 空内容占位 */
            <div className="flex items-center gap-2 text-muted-foreground">
              {message.status === 'pending' && (
                <span className="inline-flex gap-1">
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '0ms' }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '300ms' }}
                  />
                </span>
              )}
              {message.status === 'streaming' && (
                <span className="text-sm italic">正在生成回复...</span>
              )}
            </div>
          )}
        </div>

        {/* 操作按钮（悬停显示） */}
        <div className="mt-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {/* 复制按钮 */}
          {message.content && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => onCopy?.(message.content)}
            >
              <Copy className="h-3 w-3" />
              复制
            </Button>
          )}

          {/* 重试按钮（仅失败状态） */}
          {message.status === 'failed' && onRetry && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => onRetry(message.id)}
            >
              <RefreshCw className="h-3 w-3" />
              重试
            </Button>
          )}

          {/* 更多操作（占位） */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="更多操作"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * 状态指示器组件
 */
const StatusIndicator: FC<{ status: MessageStatus }> = ({ status }) => {
  const statusConfig = {
    pending: {
      icon: null,
      text: '准备中',
      className: 'text-muted-foreground',
    },
    streaming: {
      icon: null,
      text: '生成中',
      className: 'text-primary animate-pulse',
    },
    complete: {
      icon: null,
      text: null,
      className: '',
    },
    stopped: {
      icon: null,
      text: '已停止',
      className: 'text-yellow-500',
    },
    failed: {
      icon: null,
      text: '失败',
      className: 'text-destructive',
    },
  }

  const config = statusConfig[status]

  if (!config.text) return null

  return (
    <span className={cn('text-xs', config.className)}>
      · {config.text}
    </span>
  )
}

/**
 * 格式化时间戳
 */
function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default MessageItem
