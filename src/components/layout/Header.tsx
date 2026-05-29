import { FC } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useModelStore } from '@/stores/modelStore'
import { useUIStore } from '@/stores/uiStore'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { ModelSelector } from '@/components/models/ModelSelector'
import { TokenUsage } from '@/components/stats/TokenUsage'
import { cn } from '@/lib'
import { Menu, LogOut, User, ChevronDown, Sparkles } from 'lucide-react'

interface HeaderProps {
  className?: string
  showMobileMenu?: boolean
}

/**
 * 顶部导航栏组件
 * 包含应用 logo、模型选择器、Token 统计和用户菜单
 */
export const Header: FC<HeaderProps> = ({ className, showMobileMenu = true }) => {
  const logout = useAuthStore((state) => state.logout)
  const token = useAuthStore((state) => state.token)
  const { toggleSidebar, sidebarOpen } = useUIStore()
  const { selectedModelId, models } = useModelStore()
  const selectedModel = models.find((m) => m.id === selectedModelId)

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
      } catch (error) {
        console.error('Logout failed:', error)
      }
    }
    logout()
  }

  return (
    <header
      className={cn(
        'h-14 border-b bg-card flex items-center justify-between px-4 shrink-0',
        className
      )}
    >
      {/* 左侧：Logo 和菜单按钮 */}
      <div className="flex items-center gap-3">
        {showMobileMenu && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="md:hidden"
            aria-label={sidebarOpen ? '收起侧边栏' : '展开侧边栏'}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none">Pi Agent</span>
            <span className="text-[10px] text-muted-foreground mt-0.5">智能助手</span>
          </div>
        </div>
      </div>

      {/* 中间：模型选择器 */}
      <div className="hidden sm:flex items-center">
        <ModelSelector />
      </div>

      {/* 右侧：Token 统计和用户菜单 */}
      <div className="flex items-center gap-3">
        {/* Token 用量显示 - 桌面端 */}
        <div className="hidden md:block">
          <TokenUsage />
        </div>

        {/* 用户菜单 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary">
                <User className="h-4 w-4" />
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                <User className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">用户</span>
                <span className="text-xs text-muted-foreground">已登录</span>
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            {/* 当前模型信息 */}
            <div className="px-2 py-1.5">
              <span className="text-xs text-muted-foreground">当前模型</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-medium">
                  {selectedModel?.name || '未选择'}
                </span>
                {selectedModel?.provider && (
                  <Badge variant="secondary" className="text-[10px]">
                    {selectedModel.provider}
                  </Badge>
                )}
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            {/* 移动端显示的 Token 统计 */}
            <div className="md:hidden px-2 py-1.5">
              <TokenUsage compact />
            </div>
            
            <DropdownMenuSeparator className="md:hidden" />
            
            <DropdownMenuItem 
              onClick={handleLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              退出登录
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
