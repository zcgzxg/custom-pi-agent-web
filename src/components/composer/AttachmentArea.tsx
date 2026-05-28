import { FC, useRef, useCallback, useEffect, useState } from 'react'
import { Paperclip, ImagePlus, Loader2 } from 'lucide-react'
import { useAttachmentStore } from '@/stores/attachmentStore'
import { AttachmentChip } from './AttachmentChip'
import { cn } from '@/lib'

/** 允许的文件类型字符串（用于 input accept 属性） */
const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
].join(',')

interface AttachmentAreaProps {
  /** 是否正在上传（用于禁用某些操作） */
  isUploading?: boolean
}

/**
 * 附件区域组件。
 *
 * 放置在 composer textarea 上方，显示附件预览芯片，
 * 提供文件选择按钮，支持拖拽和粘贴图片。
 */
export const AttachmentArea: FC<AttachmentAreaProps> = ({ isUploading = false }) => {
  const { attachments, addAttachment, removeAttachment } = useAttachmentStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // 处理文件选择
  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      for (const file of Array.from(files)) {
        addAttachment(file)
      }
    },
    [addAttachment],
  )

  // 文件 input 变化
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files) {
        handleFiles(files)
        e.target.value = '' // 重置，允许重复选择同一文件
      }
    },
    [handleFiles],
  )

  // 拖拽事件处理器
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        handleFiles(files)
      }
    },
    [handleFiles],
  )

  // 粘贴图片处理
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return

      const files: File[] = []
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            // 粘贴的图片没有文件名，生成一个
            const ext = item.type.split('/')[1] || 'png'
            const namedFile = new File([file], `pasted-image-${Date.now()}.${ext}`, {
              type: item.type,
            })
            files.push(namedFile)
          }
        }
      }

      if (files.length > 0) {
        e.preventDefault()
        handleFiles(files)
      }
    }

    document.addEventListener('paste', handlePaste)
    return () => {
      document.removeEventListener('paste', handlePaste)
    }
  }, [handleFiles])

  if (attachments.length === 0 && !isDragging) {
    // 没有附件时显示紧凑的添加按钮行
    return (
      <div className="flex items-center gap-2 px-3 py-1.5">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={handleFileInputChange}
        />
        <input
          ref={imageInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs',
            'text-muted-foreground hover:bg-muted hover:text-foreground',
            'transition-colors',
            isUploading && 'cursor-not-allowed opacity-50',
          )}
          aria-label="添加附件"
          title="添加文件"
        >
          <Paperclip className="h-3.5 w-3.5" />
          <span>添加文件</span>
        </button>

        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          disabled={isUploading}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs',
            'text-muted-foreground hover:bg-muted hover:text-foreground',
            'transition-colors',
            isUploading && 'cursor-not-allowed opacity-50',
          )}
          aria-label="添加图片"
          title="添加图片"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>图片</span>
        </button>

        <span className="text-[10px] text-muted-foreground/60">
          拖拽或粘贴图片
        </span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'border-t bg-card/50 px-3 py-2',
        'transition-colors',
        isDragging && 'border-blue-400 bg-blue-50/50 dark:bg-blue-950/20',
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* 拖拽提示 */}
      {isDragging && (
        <div className="mb-2 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-blue-400 py-3">
          <Paperclip className="h-5 w-5 text-blue-500" />
          <span className="text-sm font-medium text-blue-500">释放以上传文件</span>
        </div>
      )}

      {/* 附件芯片列表 */}
      <div className="flex flex-wrap gap-2">
        {attachments.map((attachment) => (
          <AttachmentChip
            key={attachment.id}
            attachment={attachment}
            onRemove={removeAttachment}
          />
        ))}
      </div>

      {/* 添加更多按钮 */}
      <div className="mt-2 flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={handleFileInputChange}
        />
        <input
          ref={imageInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs',
            'text-muted-foreground hover:bg-muted hover:text-foreground',
            'transition-colors',
            isUploading && 'cursor-not-allowed opacity-50',
          )}
        >
          <Paperclip className="h-3.5 w-3.5" />
          添加更多
        </button>

        {isUploading && (
          <span className="flex items-center gap-1 text-xs text-blue-500">
            <Loader2 className="h-3 w-3 animate-spin" />
            上传中...
          </span>
        )}
      </div>
    </div>
  )
}
