import { FC } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { useSessionStore } from '@/stores/sessionStore'
import { SessionList } from '@/components/sessions/SessionList'
import { SessionSearch } from '@/components/sessions/SessionSearch'
import { Button } from '@/components/ui/Button'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { cn } from '@/lib'
import { Plus, PanelLeftClose, PanelLeftOpen } from 'lucide-react'

interface SidebarProps {
  className?: string
}

/**
 * 侧边栏组件
 * 包含会话搜索、新建会话按钮和会话列表
 */
export const Sidebar: FC<SidebarProps> = ({ className }) => {
  const { sidebarOpen, toggleSidebar } = useUIStore()

  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-card transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-72' : 'w-0 opacity-0 overflow-hidden',
        className
      )}
    >
      {/* 侧边栏头部 */}
      <div className="flex h-14 items-center justify-between border-b px-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">会话</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="h-7 w-7"
          title="收起侧边栏"
        >
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      {/* 搜索和新建 */}
      <div className="space-y-2 p-3 shrink-0">
        <SessionSearch />
        <NewChatButton />
      </div>

      {/* 会话列表 */}
      <ScrollArea className="flex-1">
        <SessionList />
      </ScrollArea>
    </aside>
  )
}

/**
 * 新建会话按钮
 */
const NewChatButton: FC = () => {
  const { createNewSession } = useSessionStore()

  const handleNewChat = () => {
    createNewSession()
  }

  return (
    <Button 
      variant="outline" 
      className="w-full justify-start gap-2"
      onClick={handleNewChat}
    >
      <Plus className="h-4 w-4" />
      <span>新建会话</span>
    </Button>
  )
}

/**
 * 侧边栏展开按钮（用于收起状态下的展开）
 */
export const SidebarToggle: FC<{ className?: string }> = ({ className }) => {
  const { sidebarOpen, toggleSidebar } = useUIStore()

  if (sidebarOpen) return null

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      className={cn(
        'h-9 w-9 rounded-full bg-card border shadow-sm',
        'hover:bg-accent transition-colors',
        className
      )}
      title="展开侧边栏"
    >
      <PanelLeftOpen className="h-4 w-4" />
    </Button>
  )
}
