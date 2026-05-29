import { FC, useState } from 'react'
import { useSessionStore } from '@/stores/sessionStore'
import { useSessions } from '@/hooks/useSessions'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { cn } from '@/lib'
import { MessageSquare, Trash2, MoreHorizontal, Hash } from 'lucide-react'
import type { Session } from '@/stores/sessionStore'

interface SessionItemProps {
  session: Session
  isActive?: boolean
  className?: string
}

/**
 * 会话列表项组件
 * 显示单个会话的信息，支持选择和删除操作
 */
export const SessionItem: FC<SessionItemProps> = ({
  session,
  isActive = false,
  className,
}) => {
  const { setActiveSession, activeSessionId } = useSessionStore()
  const { deleteSession, isDeleting } = useSessions()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const isCurrentlyActive = isActive || session.id === activeSessionId

  const handleClick = () => {
    if (!isCurrentlyActive) {
      setActiveSession(session.id)
    }
  }

  const handleDelete = () => {
    deleteSession(session.id)
    setShowDeleteDialog(false)
  }

  // 格式化日期
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      // 今天
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    } else if (diffDays === 1) {
      return '昨天'
    } else if (diffDays < 7) {
      return `${diffDays} 天前`
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
      })
    }
  }

  return (
    <>
      <div
        className={cn(
          'group relative flex items-center gap-3 rounded-lg px-3 py-2.5',
          'cursor-pointer transition-colors',
          'hover:bg-accent/50',
          isCurrentlyActive && 'bg-accent text-accent-foreground',
          className
        )}
        data-session-id={session.id}
        data-active={isCurrentlyActive ? 'true' : 'false'}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick()
          }
        }}
      >
        {/* 会话图标 */}
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
            isCurrentlyActive ? 'bg-primary/20' : 'bg-secondary'
          )}
        >
          <MessageSquare
            className={cn(
              'h-4 w-4',
              isCurrentlyActive ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        </div>

        {/* 会话信息 */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'truncate text-sm font-medium',
                isCurrentlyActive ? 'text-accent-foreground' : 'text-foreground'
              )}
            >
              {session.title}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatDate(session.updatedAt)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Hash className="h-3 w-3" />
            <span>{session.messageCount} 条消息</span>
          </div>
        </div>

        {/* 操作菜单 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'h-7 w-7 shrink-0 opacity-0 transition-opacity',
                'group-hover:opacity-100 focus:opacity-100',
                'hover:bg-accent',
                isCurrentlyActive && 'opacity-100'
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation()
                setActiveSession(session.id)
              }}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              打开会话
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={(e) => {
                e.stopPropagation()
                setShowDeleteDialog(true)
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              删除会话
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除会话</DialogTitle>
            <DialogDescription>
              确定要删除会话 &quot;{session.title}&quot; 吗？此操作无法撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? '删除中...' : '删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
