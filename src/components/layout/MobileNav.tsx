import { FC } from 'react'
import { Button } from '@/components/ui/Button'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { SessionList } from '@/components/sessions/SessionList'
import { SessionSearch } from '@/components/sessions/SessionSearch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog'
import { cn } from '@/lib'
import { Menu, Plus, MessageSquare } from 'lucide-react'

interface MobileNavProps {
  className?: string
}

/**
 * 移动端导航组件
 * 使用 Dialog 在移动端显示会话列表
 */
export const MobileNav: FC<MobileNavProps> = ({ className }) => {
  return (
    <div className={cn('md:hidden', className)}>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            aria-label="打开菜单"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[90vw] max-w-[360px] bg-card max-h-[85vh]">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
              <DialogTitle className="text-left">会话列表</DialogTitle>
            </div>
          </DialogHeader>
          
          <div className="py-4 space-y-3">
            {/* 新建会话按钮 */}
            <Button 
              variant="outline" 
              className="w-full justify-start gap-2"
            >
              <Plus className="h-4 w-4" />
              <span>新建会话</span>
            </Button>
            
            {/* 搜索框 */}
            <SessionSearch />
          </div>
          
          {/* 会话列表 */}
          <ScrollArea className="h-[50vh]">
            <SessionList />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}
