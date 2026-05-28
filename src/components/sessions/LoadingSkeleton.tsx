import { FC } from 'react'
import { cn } from '@/lib'
import { Skeleton } from '@/components/ui/Skeleton'

interface LoadingSkeletonProps {
  count?: number
  className?: string
}

/**
 * 会话列表骨架屏组件
 * 加载状态时显示的占位内容
 */
export const LoadingSkeleton: FC<LoadingSkeletonProps> = ({
  count = 5,
  className,
}) => {
  return (
    <div className={cn('space-y-2 p-2', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-lg p-3"
        >
          {/* 图标占位 */}
          <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />

          {/* 内容占位 */}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Skeleton 组件
 * 用于显示加载占位符
 */
import { Skeleton as RadixSkeleton } from '@/components/ui/Skeleton'
export { RadixSkeleton as Skeleton }
