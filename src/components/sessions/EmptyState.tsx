import { FC } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib'
import { MessageSquarePlus, Sparkles } from 'lucide-react'

interface EmptyStateProps {
  className?: string
  onNewChat?: () => void
}

/**
 * 会话空状态组件
 * 当没有会话时显示
 */
export const EmptyState: FC<EmptyStateProps> = ({ className, onNewChat }) => {
  const handleNewChat = () => {
    // 这里将在后续任务中实现创建新会话的逻辑
    console.log('创建新会话')
    onNewChat?.()
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center',
        className
      )}
    >
      {/* 装饰图标 */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>

      {/* 标题 */}
      <h3 className="mb-2 text-lg font-semibold text-foreground">
        还没有会话
      </h3>

      {/* 描述 */}
      <p className="mb-6 max-w-[240px] text-sm text-muted-foreground">
        开始一个新的对话，探索 AI 的无限可能。点击下方的按钮创建您的第一个会话。
      </p>

      {/* 新建会话按钮 */}
      <Button
        onClick={handleNewChat}
        className="gap-2"
      >
        <MessageSquarePlus className="h-4 w-4" />
        新建会话
      </Button>

      {/* 提示信息 */}
      <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="h-1 w-1 rounded-full bg-muted-foreground" />
        <span>按 Ctrl + N 快速新建会话</span>
      </div>
    </div>
  )
}
