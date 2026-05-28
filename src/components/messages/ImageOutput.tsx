/**
 * ImageOutput 组件
 * 
 * 提供图片渲染功能，支持：
 * - 受约束的响应式布局
 * - 加载状态占位
 * - 错误状态回退
 * - 无障碍 alt 文本
 * - base64 和 URL 数据源
 */

import { FC, useState, useCallback } from 'react'
import { ImageIcon, AlertCircle } from 'lucide-react'
import { cn } from '@/lib'

export interface ImageOutputProps {
  /** 图片源（URL 或 base64） */
  src: string
  /** 无障碍描述文本 */
  alt?: string
  /** 自定义类名 */
  className?: string
  /** 最大宽度（默认 100%） */
  maxWidth?: string | number
  /** 点击事件处理 */
  onClick?: () => void
}

type ImageState = 'loading' | 'loaded' | 'error'

/**
 * 图片输出组件
 * 
 * 处理图片加载和错误状态，提供无障碍支持
 */
export const ImageOutput: FC<ImageOutputProps> = ({
  src,
  alt = '',
  className,
  maxWidth = '100%',
  onClick,
}) => {
  const [state, setState] = useState<ImageState>('loading')

  const handleLoad = useCallback(() => {
    setState('loaded')
  }, [])

  const handleError = useCallback(() => {
    setState('error')
  }, [])

  // 加载中状态
  if (state === 'loading') {
    return (
      <div
        className={cn(
          'relative rounded-lg overflow-hidden',
          'bg-muted border border-dashed border-border',
          'flex items-center justify-center',
          'min-h-[200px]',
          className
        )}
        style={{ maxWidth }}
      >
        {/* 骨架屏占位 */}
        <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-muted animate-pulse" />
        
        {/* 加载图标 */}
        <div className="relative z-10 flex flex-col items-center gap-3 text-muted-foreground">
          <div className="w-12 h-12 rounded-full bg-accent/50 flex items-center justify-center">
            <ImageIcon className="w-6 h-6" />
          </div>
          <span className="text-sm">加载中...</span>
        </div>

        {/* 实际图片（隐藏加载） */}
        <img
          src={src}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          className="absolute inset-0 w-full h-full opacity-0"
          loading="lazy"
        />
      </div>
    )
  }

  // 错误状态
  if (state === 'error') {
    return (
      <div
        className={cn(
          'relative rounded-lg overflow-hidden',
          'bg-destructive/5 border border-dashed border-destructive/30',
          'flex items-center justify-center',
          'min-h-[200px]',
          className
        )}
        style={{ maxWidth }}
        role="img"
        aria-label={alt || '图片加载失败'}
      >
        <div className="flex flex-col items-center gap-3 text-destructive/70">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">图片加载失败</p>
            {alt && (
              <p className="text-xs mt-1 opacity-70 max-w-[200px] truncate">
                {alt}
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 加载完成状态
  return (
    <div
      className={cn(
        'relative rounded-lg overflow-hidden',
        'bg-card border border-border',
        onClick && 'cursor-pointer hover:opacity-90 transition-opacity',
        className
      )}
      style={{ maxWidth }}
      onClick={onClick}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-auto object-contain"
        loading="lazy"
        onError={handleError}
      />
      
      {/* 如果有 alt 文本，显示为标题 */}
      {alt && (
        <div className="absolute bottom-0 left-0 right-0 px-4 py-2 bg-black/60 text-white text-xs">
          {alt}
        </div>
      )}
    </div>
  )
}

export default ImageOutput
