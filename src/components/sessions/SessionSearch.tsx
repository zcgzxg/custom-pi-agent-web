import { FC } from 'react'
import { useSessionStore } from '@/stores/sessionStore'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib'
import { Search, X } from 'lucide-react'

interface SessionSearchProps {
  className?: string
  placeholder?: string
}

/**
 * 会话搜索组件
 * 用于过滤会话列表
 */
export const SessionSearch: FC<SessionSearchProps> = ({
  className,
  placeholder = '搜索会话...',
}) => {
  const { searchQuery, setSearchQuery } = useSessionStore()

  const handleClear = () => {
    setSearchQuery('')
  }

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className={cn(
          'pl-9 pr-9',
          'bg-secondary/50 border-0',
          'placeholder:text-muted-foreground',
          'focus-visible:ring-1 focus-visible:ring-ring'
        )}
      />
      {searchQuery && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="清除搜索"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
