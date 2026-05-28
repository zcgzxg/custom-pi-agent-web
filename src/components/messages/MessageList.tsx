import { FC, useRef, useEffect, useState, useCallback } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MessageItem } from './MessageItem'
import { cn } from '@/lib'
import type { Message } from '@/shared/types'

interface MessageListProps {
  messages: Message[]
  isStreaming?: boolean
  onRetry?: (messageId: string) => void
  onCopy?: (content: string) => void
  className?: string
}

/**
 * 消息列表组件
 * 
 * 特性：
 * - 可滚动的消息容器
 * - 粘性滚动：用户靠近底部时自动跟随流式输出
 * - 返回到底部控制：当用户向上滚动时显示
 * - 使用 IntersectionObserver 检测是否靠近底部
 * - 虚拟化兼容结构（暂不需要虚拟化）
 */
export const MessageList: FC<MessageListProps> = ({
  messages,
  isStreaming = false,
  onRetry,
  onCopy,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const [isNearBottom, setIsNearBottom] = useState(true)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  /**
   * 滚动到底部
   */
  const scrollToBottom = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [])

  /**
   * 检查是否靠近底部（使用 IntersectionObserver 模式）
   */
  const checkNearBottom = useCallback(() => {
    const container = containerRef.current
    if (!container) return

    // 距离底部 100px 以内视为"靠近底部"
    const threshold = 100
    const scrollBottom = container.scrollTop + container.clientHeight
    const isNear = container.scrollHeight - scrollBottom <= threshold

    setIsNearBottom(isNear)
    setShowScrollButton(!isNear && messages.length > 0)
  }, [messages.length])

  /**
   * 处理滚动事件
   */
  const handleScroll = useCallback(() => {
    checkNearBottom()

    // 防抖：清除之前的定时器
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current)
    }

    // 设置新的定时器，在滚动停止后再次检查
    scrollTimeoutRef.current = setTimeout(() => {
      checkNearBottom()
    }, 150)
  }, [checkNearBottom])

  /**
   * 使用 IntersectionObserver 监听底部元素
   */
  useEffect(() => {
    const bottomElement = bottomRef.current
    const container = containerRef.current
    if (!bottomElement || !container) return

    // 创建 IntersectionObserver
    const observer = new IntersectionObserver(
      ([entry]) => {
        // 当底部元素可见时，用户靠近底部
        setIsNearBottom(entry.isIntersecting)
        setShowScrollButton(!entry.isIntersecting && messages.length > 0)
      },
      {
        root: container,
        threshold: 0,
        rootMargin: '0px 0px -100px 0px', // 提前 100px 触发
      }
    )

    observer.observe(bottomElement)

    return () => {
      observer.disconnect()
    }
  }, [messages.length])

  /**
   * 粘性滚动：当流式传输且用户靠近底部时，自动滚动
   */
  useEffect(() => {
    if (isStreaming && isNearBottom) {
      scrollToBottom()
    }
  }, [messages, isStreaming, isNearBottom, scrollToBottom])

  /**
   * 初始滚动到底部
   */
  useEffect(() => {
    if (messages.length > 0 && isNearBottom) {
      scrollToBottom()
    }
  }, [messages.length, isNearBottom, scrollToBottom])

  /**
   * 清理定时器
   */
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className="relative flex-1 overflow-hidden">
      {/* 消息滚动容器 */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className={cn(
          'h-full overflow-y-auto',
          'scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent',
          className
        )}
      >
        <div className="min-h-full pb-4">
          {messages.length === 0 ? (
            /* 空状态 */
            <div className="flex h-full items-center justify-center p-8">
              <div className="text-center text-muted-foreground">
                <p className="text-sm">开始一个新的对话</p>
                <p className="mt-1 text-xs">在下方输入你的问题</p>
              </div>
            </div>
          ) : (
            /* 消息列表 */
            <div className="flex flex-col">
              {messages.map((message) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  onRetry={onRetry}
                  onCopy={onCopy}
                />
              ))}
              {/* 底部锚点元素，用于 IntersectionObserver */}
              <div ref={bottomRef} className="h-1" />
            </div>
          )}
        </div>
      </div>

      {/* 返回到底部按钮 */}
      {showScrollButton && (
        <Button
          variant="secondary"
          size="sm"
          onClick={scrollToBottom}
          className={cn(
            'absolute bottom-4 right-4',
            'h-8 gap-1 rounded-full px-3',
            'shadow-lg',
            'animate-in fade-in slide-in-from-bottom-2 duration-200'
          )}
        >
          <ChevronDown className="h-4 w-4" />
          <span className="text-xs">回到底部</span>
        </Button>
      )}
    </div>
  )
}

export default MessageList
