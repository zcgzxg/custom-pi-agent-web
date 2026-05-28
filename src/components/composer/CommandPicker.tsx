/**
 * CommandPicker Component
 * 内联命令选择器 - 支持键盘导航、鼠标选择、分类显示
 */

import * as React from 'react'
import { useEffect, useRef, useState, useCallback } from 'react'
import { Popover, PopoverContent } from '@/components/ui/Popover'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { cn } from '@/lib'
import {
  CommandSuggestion,
  CommandCategory,
  filterCommands,
  groupCommandsByCategory,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
} from '@/lib/commands'
import {
  Cpu,
  Trash2,
  FilePlus,
  HelpCircle,
  Settings,
  Zap,
  Sparkles,
  FileText,
  Layout,
  ChevronRight,
} from 'lucide-react'

// 图标映射
const ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu,
  Trash2,
  FilePlus,
  HelpCircle,
  Settings,
  Zap,
  Sparkles,
  FileText,
  Layout,
  ChevronRight,
}

interface CommandPickerProps {
  /** 是否打开 */
  open: boolean
  /** 打开状态改变回调 */
  onOpenChange: (open: boolean) => void
  /** 命令列表 */
  commands: CommandSuggestion[]
  /** 过滤文本 */
  filterText: string
  /** 选择回调 */
  onSelect: (command: CommandSuggestion) => void
  /** 关闭回调 */
  onClose: () => void
  /** 定位锚点元素 */
  anchorEl?: HTMLElement | null
  /** 自定义样式类名 */
  className?: string
}

/**
 * CommandPicker 组件
 * 显示过滤后的命令建议，支持键盘和鼠标交互
 */
export const CommandPicker: React.FC<CommandPickerProps> = ({
  open,
  onOpenChange,
  commands,
  filterText,
  onSelect,
  onClose,
  anchorEl,
  className,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [filteredCommands, setFilteredCommands] = useState<CommandSuggestion[]>([])
  const [groupedCommands, setGroupedCommands] = useState<Record<string, CommandSuggestion[]>>({})
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  // 过滤命令
  useEffect(() => {
    const filtered = filterCommands(commands, filterText, 20)
    setFilteredCommands(filtered)
    setGroupedCommands(groupCommandsByCategory(filtered))
    setSelectedIndex(0)
  }, [commands, filterText])

  // 键盘导航
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev >= filteredCommands.length - 1 ? 0 : prev + 1
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev <= 0 ? filteredCommands.length - 1 : prev - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (filteredCommands[selectedIndex]) {
            onSelect(filteredCommands[selectedIndex])
          }
          break
        case 'Escape':
          e.preventDefault()
          onClose()
          break
        case 'Tab':
          // Tab 键关闭选择器，但不阻止默认行为
          onClose()
          break
      }
    },
    [open, filteredCommands, selectedIndex, onSelect, onClose]
  )

  // 添加键盘监听
  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, handleKeyDown])

  // 滚动到选中项
  useEffect(() => {
    if (itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [selectedIndex])

  // 获取图标组件
  const getIconComponent = (iconName?: string) => {
    const Icon = iconName ? ICON_COMPONENTS[iconName] : null
    return Icon || Zap
  }

  // 获取分类图标
  const getCategoryIcon = (category: CommandCategory) => {
    const iconName = CATEGORY_ICONS[category] || 'Zap'
    return ICON_COMPONENTS[iconName] || Zap
  }

  // 空状态
  if (filteredCommands.length === 0) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverContent
          align="start"
          side="top"
          sideOffset={8}
          className={cn(
            'w-80 border bg-popover p-0 text-popover-foreground shadow-lg',
            className
          )}
          style={
            anchorEl
              ? {
                  position: 'fixed',
                  left: anchorEl.getBoundingClientRect().left,
                  top: anchorEl.getBoundingClientRect().top - 8,
                }
              : undefined
          }
        >
          <div className="flex items-center justify-center p-8 text-sm text-muted-foreground">
            没有找到匹配的命令
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  // 扁平化的命令列表（用于索引映射）
  let currentIndex = 0

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverContent
        align="start"
        side="top"
        sideOffset={8}
        className={cn(
          'w-80 border bg-popover p-0 text-popover-foreground shadow-lg',
          className
        )}
        style={
          anchorEl
            ? {
                position: 'fixed',
                left: anchorEl.getBoundingClientRect().left,
                top: anchorEl.getBoundingClientRect().top - 8,
              }
            : undefined
        }
      >
        <div ref={containerRef} className="flex flex-col">
          {/* 标题栏 */}
          <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
            命令建议
            {filterText && (
              <span className="ml-1 text-muted-foreground/60">
                · 过滤 "{filterText}"
              </span>
            )}
          </div>

          {/* 命令列表 */}
          <ScrollArea className="max-h-64">
            <div className="p-1">
              {Object.entries(groupedCommands).map(([category, cmds]) => {
                if (cmds.length === 0) return null

                const CategoryIcon = getCategoryIcon(category as CommandCategory)

                return (
                  <div key={category} className="mb-2 last:mb-0">
                    {/* 分类标题 */}
                    <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      <CategoryIcon className="h-3.5 w-3.5" />
                      {CATEGORY_LABELS[category as CommandCategory] || category}
                    </div>

                    {/* 命令项 */}
                    <div className="space-y-0.5">
                      {cmds.map((cmd) => {
                        const index = currentIndex++
                        const isSelected = index === selectedIndex
                        const IconComponent = getIconComponent(cmd.icon)

                        return (
                          <button
                            key={cmd.id}
                            ref={(el) => {
                              itemRefs.current[index] = el
                            }}
                            onClick={() => onSelect(cmd)}
                            onMouseEnter={() => setSelectedIndex(index)}
                            className={cn(
                              'flex w-full items-start gap-3 rounded-md px-2 py-2 text-left transition-colors',
                              'focus:outline-none focus:ring-1 focus:ring-ring',
                              isSelected
                                ? 'bg-accent text-accent-foreground'
                                : 'hover:bg-accent/50'
                            )}
                          >
                            {/* 图标 */}
                            <div
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
                                isSelected
                                  ? 'bg-accent-foreground/10'
                                  : 'bg-muted'
                              )}
                            >
                              <IconComponent
                                className={cn(
                                  'h-4 w-4',
                                  isSelected
                                    ? 'text-accent-foreground'
                                    : 'text-muted-foreground'
                                )}
                              />
                            </div>

                            {/* 内容 */}
                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">
                                  {cmd.trigger}
                                  {cmd.name}
                                </span>
                                {cmd.isLocalAction && (
                                  <span
                                    className={cn(
                                      'rounded px-1 py-0.5 text-[10px]',
                                      isSelected
                                        ? 'bg-accent-foreground/20 text-accent-foreground'
                                        : 'bg-muted-foreground/10 text-muted-foreground'
                                    )}
                                  >
                                    本地
                                  </span>
                                )}
                              </div>
                              <span
                                className={cn(
                                  'truncate text-xs',
                                  isSelected
                                    ? 'text-accent-foreground/80'
                                    : 'text-muted-foreground'
                                )}
                              >
                                {cmd.description}
                              </span>
                            </div>

                            {/* 快捷键提示（选中时显示） */}
                            {isSelected && (
                              <ChevronRight className="h-4 w-4 shrink-0 text-accent-foreground/60" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>

          {/* 底部提示 */}
          <div className="border-t bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>↑↓ 选择 · Enter 确认 · Esc 关闭</span>
              <span className="text-muted-foreground/60">
                {filteredCommands.length} 个命令
              </span>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * 使用 CommandPicker 的 Hook
 * 简化状态管理
 */
export function useCommandPicker(
  commands: CommandSuggestion[],
  onSelect: (command: CommandSuggestion) => void
) {
  const [open, setOpen] = useState(false)
  const [filterText, setFilterText] = useState('')
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)

  const openPicker = useCallback(
    (text: string, cursorPos: { x: number; y: number }) => {
      setFilterText(text)
      setPosition(cursorPos)
      setOpen(true)
    },
    []
  )

  const closePicker = useCallback(() => {
    setOpen(false)
    setFilterText('')
    setPosition(null)
  }, [])

  const handleSelect = useCallback(
    (command: CommandSuggestion) => {
      onSelect(command)
      closePicker()
    },
    [onSelect, closePicker]
  )

  return {
    open,
    setOpen,
    filterText,
    setFilterText,
    position,
    openPicker,
    closePicker,
    pickerProps: {
      open,
      onOpenChange: setOpen,
      commands,
      filterText,
      onSelect: handleSelect,
      onClose: closePicker,
    },
  }
}
