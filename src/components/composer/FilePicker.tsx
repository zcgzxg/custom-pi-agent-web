/**
 * FilePicker Component
 * 文件选择器 - 支持快速选择最近文件和文件搜索
 */

import * as React from 'react'
import { useEffect, useRef, useState, useCallback } from 'react'
import { Popover, PopoverContent } from '@/components/ui/Popover'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { cn } from '@/lib'
import {
  FileText,
  FileCode,
  FileImage,
  FileJson,
  FileSpreadsheet,
  MoreHorizontal,
  ChevronRight,
  Clock,
  Search,
  FolderOpen,
} from 'lucide-react'

// 文件类型定义
export interface FileSuggestion {
  id: string
  name: string
  path: string
  type: string
  size?: number
  lastModified?: number
  icon?: string
}

// 文件类型图标映射
const FILE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  text: FileText,
  code: FileCode,
  image: FileImage,
  json: FileJson,
  spreadsheet: FileSpreadsheet,
  default: FileText,
}

// 根据文件扩展名获取文件类型
function getFileType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  
  const typeMap: Record<string, string> = {
    // 代码文件
    ts: 'code',
    tsx: 'code',
    js: 'code',
    jsx: 'code',
    py: 'code',
    java: 'code',
    cpp: 'code',
    c: 'code',
    go: 'code',
    rs: 'code',
    swift: 'code',
    php: 'code',
    rb: 'code',
    // 配置文件
    json: 'json',
    yaml: 'code',
    yml: 'code',
    toml: 'code',
    // 文档
    md: 'text',
    txt: 'text',
    doc: 'text',
    docx: 'text',
    pdf: 'text',
    // 图片
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
    gif: 'image',
    svg: 'image',
    webp: 'image',
    // 表格
    csv: 'spreadsheet',
    xlsx: 'spreadsheet',
    xls: 'spreadsheet',
  }
  
  return typeMap[ext] || 'default'
}

interface FilePickerProps {
  /** 是否打开 */
  open: boolean
  /** 打开状态改变回调 */
  onOpenChange: (open: boolean) => void
  /** 文件列表 */
  files: FileSuggestion[]
  /** 过滤文本 */
  filterText: string
  /** 选择回调 */
  onSelect: (file: FileSuggestion) => void
  /** 关闭回调 */
  onClose: () => void
  /** 定位锚点元素 */
  anchorEl?: HTMLElement | null
  /** 自定义样式类名 */
  className?: string
  /** 是否显示搜索框 */
  showSearch?: boolean
  /** 空状态文本 */
  emptyText?: string
}

/**
 * FilePicker 组件
 * 显示文件建议列表，支持键盘和鼠标交互
 */
export const FilePicker: React.FC<FilePickerProps> = ({
  open,
  onOpenChange,
  files,
  filterText,
  onSelect,
  onClose,
  anchorEl,
  className,
  showSearch = true,
  emptyText = '没有找到匹配的文件',
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [filteredFiles, setFilteredFiles] = useState<FileSuggestion[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)

  // 过滤文件
  useEffect(() => {
    const query = (filterText || searchQuery).toLowerCase().trim()
    
    if (!query) {
      // 无过滤时显示最近文件
      setFilteredFiles(files.slice(0, 10))
      return
    }
    
    const filtered = files.filter((file) => {
      const nameMatch = file.name.toLowerCase().includes(query)
      const pathMatch = file.path.toLowerCase().includes(query)
      const typeMatch = file.type.toLowerCase().includes(query)
      return nameMatch || pathMatch || typeMatch
    })
    
    // 排序：名称匹配优先
    const scored = filtered.map((file) => {
      let score = 0
      const name = file.name.toLowerCase()
      
      if (name === query) score += 100
      else if (name.startsWith(query)) score += 80
      else if (name.includes(query)) score += 60
      
      return { file, score }
    })
    
    const sorted = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 15)
      .map((item) => item.file)
    
    setFilteredFiles(sorted)
    setSelectedIndex(0)
  }, [files, filterText, searchQuery])

  // 键盘导航
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return

      // 搜索框获得焦点时不处理某些按键
      if (searchInputRef.current === document.activeElement) {
        if (e.key === 'Enter') {
          e.preventDefault()
          if (filteredFiles[selectedIndex]) {
            onSelect(filteredFiles[selectedIndex])
          }
          return
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          searchInputRef.current?.blur()
          return
        }
        return
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev >= filteredFiles.length - 1 ? 0 : prev + 1
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev <= 0 ? filteredFiles.length - 1 : prev - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (filteredFiles[selectedIndex]) {
            onSelect(filteredFiles[selectedIndex])
          }
          break
        case 'Escape':
          e.preventDefault()
          onClose()
          break
        case '/':
        case '@':
          // 切换到搜索
          if (showSearch) {
            e.preventDefault()
            searchInputRef.current?.focus()
          }
          break
      }
    },
    [open, filteredFiles, selectedIndex, onSelect, onClose, showSearch]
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

  // 打开时聚焦搜索框
  useEffect(() => {
    if (open && showSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
    }
  }, [open, showSearch])

  // 获取文件图标
  const getFileIcon = (filename: string) => {
    const type = getFileType(filename)
    return FILE_ICONS[type] || FILE_ICONS.default
  }

  // 格式化文件大小
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  // 格式化时间
  const formatTime = (timestamp?: number): string => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    
    // 小于1小时显示分钟
    if (diff < 60 * 60 * 1000) {
      const mins = Math.floor(diff / (60 * 1000))
      return mins < 1 ? '刚刚' : `${mins} 分钟前`
    }
    
    // 小于24小时显示小时
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.floor(diff / (60 * 60 * 1000))
      return `${hours} 小时前`
    }
    
    // 显示日期
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverContent
        align="start"
        side="top"
        sideOffset={8}
        className={cn(
          'w-96 border bg-popover p-0 text-popover-foreground shadow-lg',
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
        <div className="flex flex-col">
          {/* 搜索框 */}
          {showSearch && (
            <div className="border-b px-3 py-2">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="搜索文件..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault()
                      searchInputRef.current?.blur()
                      setSelectedIndex(0)
                    }
                  }}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    清除
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 文件列表 */}
          <ScrollArea className="max-h-72">
            {filteredFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <FolderOpen className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">{emptyText}</p>
                <p className="mt-1 text-xs text-muted-foreground/60">
                  输入文件名或路径搜索
                </p>
              </div>
            ) : (
              <div className="p-1">
                {/* 分组标题 - 如果有搜索词 */}
                {searchQuery && (
                  <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    <Search className="h-3.5 w-3.5" />
                    搜索结果
                  </div>
                )}

                {/* 最近文件标题 - 如果没有搜索词 */}
                {!searchQuery && (
                  <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    最近文件
                  </div>
                )}

                {/* 文件项 */}
                <div className="space-y-0.5">
                  {filteredFiles.map((file, index) => {
                    const isSelected = index === selectedIndex
                    const IconComponent = getFileIcon(file.name)

                    return (
                      <button
                        key={file.id}
                        ref={(el) => {
                          itemRefs.current[index] = el
                        }}
                        onClick={() => onSelect(file)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors',
                          'focus:outline-none focus:ring-1 focus:ring-ring',
                          isSelected
                            ? 'bg-accent text-accent-foreground'
                            : 'hover:bg-accent/50'
                        )}
                      >
                        {/* 文件图标 */}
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
                          <span className="truncate font-medium">
                            {file.name}
                          </span>
                          <span
                            className={cn(
                              'truncate text-xs',
                              isSelected
                                ? 'text-accent-foreground/80'
                                : 'text-muted-foreground'
                            )}
                          >
                            {file.path}
                          </span>
                        </div>

                        {/* 元信息 */}
                        <div
                          className={cn(
                            'shrink-0 text-right text-xs',
                            isSelected
                              ? 'text-accent-foreground/60'
                              : 'text-muted-foreground/60'
                          )}
                        >
                          {file.size && <div>{formatFileSize(file.size)}</div>}
                          {file.lastModified && (
                            <div>{formatTime(file.lastModified)}</div>
                          )}
                        </div>

                        {/* 选中指示 */}
                        {isSelected && (
                          <ChevronRight className="h-4 w-4 shrink-0 text-accent-foreground/60" />
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* 更多文件链接 */}
                {!searchQuery && files.length > 10 && (
                  <button
                    className="mt-2 flex w-full items-center justify-center gap-1 rounded-md py-2 text-xs text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                  >
                    <MoreHorizontal className="h-3 w-3" />
                    显示更多文件
                  </button>
                )}
              </div>
            )}
          </ScrollArea>

          {/* 底部提示 */}
          <div className="border-t bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>↑↓ 选择 · Enter 添加 · Esc 关闭</span>
              <span className="text-muted-foreground/60">
                {filteredFiles.length} 个文件
              </span>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * 生成示例文件列表（用于开发测试）
 */
export function generateSampleFiles(): FileSuggestion[] {
  const now = Date.now()
  
  return [
    {
      id: '1',
      name: 'package.json',
      path: 'package.json',
      type: 'json',
      size: 2450,
      lastModified: now - 3600000, // 1小时前
    },
    {
      id: '2',
      name: 'README.md',
      path: 'README.md',
      type: 'text',
      size: 5200,
      lastModified: now - 86400000, // 1天前
    },
    {
      id: '3',
      name: 'tailwind.config.ts',
      path: 'tailwind.config.ts',
      type: 'code',
      size: 1234,
      lastModified: now - 172800000, // 2天前
    },
    {
      id: '4',
      name: 'src/components/Button.tsx',
      path: 'src/components/Button.tsx',
      type: 'code',
      size: 3456,
      lastModified: now - 7200000, // 2小时前
    },
    {
      id: '5',
      name: 'src/lib/utils.ts',
      path: 'src/lib/utils.ts',
      type: 'code',
      size: 890,
      lastModified: now - 10800000, // 3小时前
    },
    {
      id: '6',
      name: 'docs/api.md',
      path: 'docs/api.md',
      type: 'text',
      size: 15432,
      lastModified: now - 259200000, // 3天前
    },
    {
      id: '7',
      name: 'src/types/index.ts',
      path: 'src/types/index.ts',
      type: 'code',
      size: 2100,
      lastModified: now - 432000000, // 5天前
    },
    {
      id: '8',
      name: 'public/logo.svg',
      path: 'public/logo.svg',
      type: 'image',
      size: 3456,
      lastModified: now - 604800000, // 7天前
    },
    {
      id: '9',
      name: 'data/users.csv',
      path: 'data/users.csv',
      type: 'spreadsheet',
      size: 12500,
      lastModified: now - 1209600000, // 14天前
    },
    {
      id: '10',
      name: 'tsconfig.json',
      path: 'tsconfig.json',
      type: 'json',
      size: 780,
      lastModified: now - 1814400000, // 21天前
    },
  ]
}

/**
 * 使用 FilePicker 的 Hook
 * 简化状态管理
 */
export function useFilePicker(
  files: FileSuggestion[],
  onSelect: (file: FileSuggestion) => void
) {
  const [open, setOpen] = useState(false)
  const [filterText, setFilterText] = useState('')

  const openPicker = useCallback((text: string = '') => {
    setFilterText(text)
    setOpen(true)
  }, [])

  const closePicker = useCallback(() => {
    setOpen(false)
    setFilterText('')
  }, [])

  const handleSelect = useCallback(
    (file: FileSuggestion) => {
      onSelect(file)
      closePicker()
    },
    [onSelect, closePicker]
  )

  return {
    open,
    setOpen,
    filterText,
    setFilterText,
    openPicker,
    closePicker,
    pickerProps: {
      open,
      onOpenChange: setOpen,
      files,
      filterText,
      onSelect: handleSelect,
      onClose: closePicker,
    },
  }
}
