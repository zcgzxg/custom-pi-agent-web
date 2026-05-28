import { FC, useRef, useCallback, useState, useEffect } from 'react'
import { Send, Square, Paperclip, Command } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib'
import { useChatStore } from '@/stores/chatStore'
import { useAttachmentStore } from '@/stores/attachmentStore'
import { parseTrigger, TriggerMatch } from '@/lib/trigger-parser'
import { CommandPicker } from './CommandPicker'
import { FilePicker } from './FilePicker'
import { AttachmentArea } from './AttachmentArea'
import {
  CommandSuggestion,
  LOCAL_UI_COMMANDS,
  filterCommands,
  executeLocalCommand,
} from '@/lib/commands'
import { FileSuggestion, generateSampleFiles } from './FilePicker'
import { useUIStore } from '@/stores/uiStore'

interface ComposerProps {
  onSubmit: (text: string, metadata?: { commands?: string[]; files?: string[]; attachments?: string[] }) => void
  onStop: () => void
  disabled?: boolean
  placeholder?: string
}

/**
 * Composer 组件 - 集成 Command 和 File Picker
 * 
 * 特性：
 * - 自动调整高度的 textarea（最小 1 行，最大 8 行）
 * - `/` 触发命令选择器
 * - `@` 或 `/file` 触发文件选择器
 * - 键盘导航支持（↑↓ 选择，Enter 确认，Esc 关闭）
 * - Enter 发送消息，Shift+Enter 换行
 * - 深色主题
 */
export const Composer: FC<ComposerProps> = ({
  onSubmit,
  onStop,
  disabled = false,
  placeholder = '发送消息... 输入 / 查看命令',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  const { isStreaming } = useChatStore()
  const { setCommandPickerOpen } = useUIStore()
  const { hasUploading, clearAll } = useAttachmentStore()

  // Command Picker 状态
  const [commandPickerOpen, setCommandPickerOpenLocal] = useState(false)
  const [commandFilter, setCommandFilter] = useState('')
  const [commandAnchor, setCommandAnchor] = useState<HTMLElement | null>(null)
  const [selectedCommands, setSelectedCommands] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const triggerRef = useRef<TriggerMatch | null>(null)

  // File Picker 状态
  const [filePickerOpen, setFilePickerOpenLocal] = useState(false)
  const [fileFilter, setFileFilter] = useState('')
  const [fileAnchor, setFileAnchor] = useState<HTMLElement | null>(null)
  const [sampleFiles] = useState(() => generateSampleFiles())

  // 自动调整 textarea 高度
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    textarea.style.height = 'auto'
    const lineHeight = 24
    const minHeight = lineHeight
    const maxHeight = lineHeight * 8
    const newHeight = Math.min(
      Math.max(textarea.scrollHeight, minHeight),
      maxHeight
    )
    textarea.style.height = `${newHeight}px`
  }, [])

  // 当文本变化时调整高度
  useEffect(() => {
    adjustHeight()
  }, [text, adjustHeight])

  // 检测触发器
  const checkTrigger = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    const cursorPos = textarea.selectionStart || 0
    const trigger = parseTrigger(text, cursorPos, {
      triggers: ['/', '@'],
      maxFilterLength: 50,
      requireLeadingSpace: false,
    })

    triggerRef.current = trigger

    if (trigger.active) {
      if (trigger.trigger === '/') {
        // 命令触发器
        setCommandFilter(trigger.filterText)
        setCommandPickerOpenLocal(true)
        setCommandPickerOpen(true)
        setCommandAnchor(textarea)
      } else if (trigger.trigger === '@') {
        // 文件触发器
        setFileFilter(trigger.filterText)
        setFilePickerOpenLocal(true)
        setFileAnchor(textarea)
      }
    } else {
      // 关闭所有选择器
      setCommandPickerOpenLocal(false)
      setFilePickerOpenLocal(false)
      setCommandPickerOpen(false)
    }
  }, [text, setCommandPickerOpen])

  // 处理输入变化
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    // 使用 setTimeout 确保光标位置已更新
    setTimeout(checkTrigger, 0)
  }

  // 处理光标位置变化
  const handleSelect = () => {
    setTimeout(checkTrigger, 0)
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 选择器打开时，让选择器处理键盘事件
    if (commandPickerOpen || filePickerOpen) {
      if (e.key === 'Escape') {
        e.preventDefault()
        closePickers()
        return
      }
      // 其他键由选择器处理
      if (['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
        return
      }
    }

    // 发送消息
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // 关闭选择器
  const closePickers = useCallback(() => {
    setCommandPickerOpenLocal(false)
    setFilePickerOpenLocal(false)
    setCommandPickerOpen(false)
    triggerRef.current = null
    textareaRef.current?.focus()
  }, [setCommandPickerOpen])

  // 处理命令选择
  const handleCommandSelect = useCallback(
    (command: CommandSuggestion) => {
      const trigger = triggerRef.current
      const textarea = textareaRef.current
      if (!textarea || !trigger) return

      const start = trigger.cursorRange[0]
      const end = trigger.cursorRange[1]

      // 获取要插入的文本
      const insertText = command.insertText || `${command.trigger}${command.name} `

      // 替换触发器文本
      const newText = text.slice(0, start) + insertText + text.slice(end)
      setText(newText)

      // 记录选择的命令
      if (!command.isLocalAction) {
        setSelectedCommands((prev) => [...prev, command.id])
      }

      // 执行本地操作
      if (command.isLocalAction && command.localAction) {
        executeLocalCommand(command)

        // 如果是 clear 命令，清空文本
        if (command.localAction === 'clearChat') {
          setText('')
          setSelectedCommands([])
          setSelectedFiles([])
        }
      }

      // 更新光标位置并聚焦
      setTimeout(() => {
        const newCursorPos = start + insertText.length
        textarea.selectionStart = newCursorPos
        textarea.selectionEnd = newCursorPos
        textarea.focus()
        adjustHeight()
      }, 0)

      closePickers()
    },
    [text, closePickers, adjustHeight]
  )

  // 处理文件选择
  const handleFileSelect = useCallback(
    (file: FileSuggestion) => {
      const trigger = triggerRef.current
      const textarea = textareaRef.current
      if (!textarea || !trigger) return

      const start = trigger.cursorRange[0]
      const end = trigger.cursorRange[1]

      // 插入文件引用
      const insertText = `@${file.name} `

      const newText = text.slice(0, start) + insertText + text.slice(end)
      setText(newText)

      // 记录选择的文件
      setSelectedFiles((prev) => [...prev, file.id])

      // 更新光标位置
      setTimeout(() => {
        const newCursorPos = start + insertText.length
        textarea.selectionStart = newCursorPos
        textarea.selectionEnd = newCursorPos
        textarea.focus()
        adjustHeight()
      }, 0)

      closePickers()
    },
    [text, closePickers, adjustHeight]
  )

  // 提交消息
  const handleSubmit = () => {
    const trimmedText = text.trim()
    if (!trimmedText || isStreaming || disabled) return

    onSubmit(trimmedText, {
      commands: selectedCommands,
      files: selectedFiles,
    })

    // 清空状态
    setText('')
    setSelectedCommands([])
    setSelectedFiles([])
    clearAll()

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  // 是否可以发送
  const uploading = hasUploading()
  const canSend = text.trim().length > 0 && !isStreaming && !disabled && !uploading

  // 过滤后的命令
  const filteredCommands = filterCommands(LOCAL_UI_COMMANDS, commandFilter, 10)

  return (
    <div ref={containerRef} className="relative">
      {/* Attachment Area — 附件预览、拖拽、粘贴 */}
      <AttachmentArea isUploading={uploading} />

      {/* Command Picker */}
      <CommandPicker
        open={commandPickerOpen}
        onOpenChange={setCommandPickerOpenLocal}
        commands={filteredCommands}
        filterText={commandFilter}
        onSelect={handleCommandSelect}
        onClose={closePickers}
        anchorEl={commandAnchor}
      />

      {/* File Picker */}
      <FilePicker
        open={filePickerOpen}
        onOpenChange={setFilePickerOpenLocal}
        files={sampleFiles}
        filterText={fileFilter}
        onSelect={handleFileSelect}
        onClose={closePickers}
        anchorEl={fileAnchor}
      />

      {/* 主输入区域 */}
      <div
        className={cn(
          'relative flex items-end gap-2 rounded-2xl border',
          'bg-secondary/50 dark:bg-secondary/30',
          'border-border/50 dark:border-border/30',
          'shadow-sm',
          'transition-colors',
          disabled && 'opacity-50 pointer-events-none',
          uploading && 'opacity-80'
        )}
      >
        {/* 附件按钮 */}
        <button
          type="button"
          onClick={() => {
            const textarea = textareaRef.current
            if (textarea) {
              setFileAnchor(textarea)
              setFilePickerOpenLocal(true)
            }
          }}
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center',
            'rounded-xl text-muted-foreground',
            'hover:bg-accent hover:text-foreground',
            'transition-colors',
            'ml-2 mb-2'
          )}
          title="添加文件"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        {/* 命令按钮 */}
        <button
          type="button"
          onClick={() => {
            const textarea = textareaRef.current
            if (textarea) {
              // 在光标位置插入 /
              const cursorPos = textarea.selectionStart || 0
              const newText = text.slice(0, cursorPos) + '/' + text.slice(cursorPos)
              setText(newText)
              setTimeout(() => {
                textarea.selectionStart = cursorPos + 1
                textarea.selectionEnd = cursorPos + 1
                checkTrigger()
              }, 0)
            }
          }}
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center',
            'rounded-xl text-muted-foreground',
            'hover:bg-accent hover:text-foreground',
            'transition-colors',
            'mb-2'
          )}
          title="命令菜单"
        >
          <Command className="h-5 w-5" />
        </button>

        {/* 文本输入区 */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onSelect={handleSelect}
          onClick={handleSelect}
          placeholder={placeholder}
          rows={1}
          className={cn(
            'flex-1 resize-none bg-transparent',
            'py-3 px-2',
            'text-foreground placeholder:text-muted-foreground',
            'focus:outline-none',
            'min-h-[44px] max-h-[192px]',
            'leading-6'
          )}
          disabled={disabled || isStreaming}
        />

        {/* 操作按钮 */}
        <div className="flex shrink-0 items-center gap-1 p-2">
          {/* 停止按钮 */}
          {isStreaming && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={onStop}
              className="h-8 w-8 rounded-lg"
              title="停止生成"
            >
              <Square className="h-4 w-4 fill-current" />
            </Button>
          )}

          {/* 发送按钮 */}
          <Button
            type="button"
            variant="default"
            size="icon"
            onClick={handleSubmit}
            disabled={!canSend}
            className={cn(
              'h-8 w-8 rounded-lg',
              'transition-all duration-200',
              canSend
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-muted text-muted-foreground'
            )}
            title="发送消息"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 提示文字 */}
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>按 Enter 发送，Shift+Enter 换行</span>
        <span className="flex items-center gap-1">
          <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px]">/</kbd>
          命令
          <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px]">@</kbd>
          文件
        </span>
      </div>

      {/* 已选文件和命令指示器 */}
      {(selectedCommands.length > 0 || selectedFiles.length > 0) && (
        <div className="mt-2 flex items-center gap-2">
          {selectedCommands.length > 0 && (
            <div className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs text-primary">
              <Command className="h-3 w-3" />
              {selectedCommands.length} 个命令
            </div>
          )}
          {selectedFiles.length > 0 && (
            <div className="flex items-center gap-1 rounded-md bg-accent/10 px-2 py-1 text-xs text-accent-foreground">
              <Paperclip className="h-3 w-3" />
              {selectedFiles.length} 个文件
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Composer
