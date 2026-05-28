import { FC } from 'react'
import { X, FileIcon, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react'
import type { AttachmentDraft } from '@/shared/types/attachments'
import { cn } from '@/lib'
import { formatFileSize } from '@/lib/attachments'

interface AttachmentChipProps {
  attachment: AttachmentDraft
  onRemove: (id: string) => void
}

/**
 * 单个附件预览芯片。
 *
 * 显示图片缩略图或文件图标、文件名、大小、上传进度/错误状态，以及删除按钮。
 */
export const AttachmentChip: FC<AttachmentChipProps> = ({ attachment, onRemove }) => {
  const { id, filename, size, previewUrl, status, progress, error, mimeType } = attachment
  const isImage = mimeType.startsWith('image/')

  const statusColors = {
    draft: 'border-border bg-card',
    uploading: 'border-blue-400 bg-blue-50 dark:bg-blue-950/30',
    ready: 'border-green-400 bg-green-50 dark:bg-green-950/30',
    failed: 'border-red-400 bg-red-50 dark:bg-red-950/30',
    removed: 'border-border bg-muted/30 opacity-50',
  }

  return (
    <div
      className={cn(
        'group relative flex items-center gap-2 rounded-lg border px-2.5 py-1.5',
        'transition-colors duration-150',
        'max-w-[200px] sm:max-w-[240px]',
        statusColors[status],
      )}
    >
      {/* 缩略图 / 图标 */}
      <div className="flex-shrink-0">
        {isImage && previewUrl ? (
          <img
            src={previewUrl}
            alt={filename}
            className="h-8 w-8 rounded object-cover"
          />
        ) : status === 'failed' ? (
          <AlertCircle className="h-8 w-8 text-red-500" />
        ) : status === 'ready' ? (
          <CheckCircle2 className="h-8 w-8 text-green-500" />
        ) : (
          <FileIcon className="h-8 w-8 text-muted-foreground" />
        )}
      </div>

      {/* 文件名 + 大小 */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-foreground" title={filename}>
          {truncateFilename(filename, 18)}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {formatFileSize(size)}
        </p>

        {/* 上传进度条 */}
        {status === 'uploading' && (
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* 错误信息 */}
        {status === 'failed' && error && (
          <p className="text-[10px] text-red-500" title={error}>
            {truncateFilename(error, 24)}
          </p>
        )}
      </div>

      {/* 上传中 spinner */}
      {status === 'uploading' && (
        <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
      )}

      {/* 删除按钮 */}
      <button
        type="button"
        onClick={() => onRemove(id)}
        className={cn(
          'flex-shrink-0 rounded p-0.5 transition-colors',
          'hover:bg-muted/80',
          'opacity-60 group-hover:opacity-100',
        )}
        aria-label={`移除 ${filename}`}
      >
        <X className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
    </div>
  )
}

/**
 * 截断文件名，保留扩展名。
 */
function truncateFilename(filename: string, maxLength: number): string {
  if (filename.length <= maxLength) return filename
  const dotIdx = filename.lastIndexOf('.')
  if (dotIdx <= 0) return filename.slice(0, maxLength) + '…'
  const ext = filename.slice(dotIdx)
  const name = filename.slice(0, dotIdx)
  const available = maxLength - ext.length - 1
  if (available <= 0) return '…' + ext
  return name.slice(0, available) + '…' + ext
}
