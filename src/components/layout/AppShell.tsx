import { FC, ReactNode } from 'react'
import { cn } from '@/lib'

interface AppShellProps {
  children: ReactNode
  className?: string
}

/**
 * 应用外壳组件
 * 提供全屏布局结构，包含侧边栏、主内容区域和底部停靠区
 */
export const AppShell: FC<AppShellProps> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'flex h-screen w-full overflow-hidden bg-background',
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * 侧边栏容器
 */
export const SidebarContainer: FC<{
  children: ReactNode
  className?: string
  collapsed?: boolean
}> = ({ children, className, collapsed = false }) => {
  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-card transition-all duration-300 ease-in-out',
        collapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-72 opacity-100',
        'md:w-72 md:opacity-100',
        className
      )}
    >
      {children}
    </aside>
  )
}

/**
 * 主内容区域
 */
export const MainContent: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <main className={cn('flex flex-1 flex-col min-w-0', className)}>
      {children}
    </main>
  )
}

/**
 * 聊天区域容器
 */
export const ChatArea: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'flex-1 overflow-hidden',
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * Composer 停靠区
 */
export const ComposerDock: FC<{
  children: ReactNode
  className?: string
}> = ({ children, className }) => {
  return (
    <div
      className={cn(
        'border-t bg-background p-4',
        className
      )}
    >
      {children}
    </div>
  )
}
