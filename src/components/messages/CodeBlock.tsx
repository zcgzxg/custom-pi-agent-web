/**
 * CodeBlock 组件
 * 
 * 提供语法高亮的代码块渲染，支持：
 * - 自动语言检测和高亮
 * - 复制到剪贴板功能
 * - 深色主题样式
 * - 长代码滚动容器
 */

import { FC, useState, useEffect, useCallback } from 'react'
import { Check, Copy } from 'lucide-react'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'
import { cn } from '@/lib'

export interface CodeBlockProps {
  /** 代码内容 */
  code: string
  /** 语言标识（可选） */
  language?: string
  /** 自定义类名 */
  className?: string
}

/**
 * 代码块组件
 * 
 * 使用 highlight.js 进行语法高亮，支持复制功能
 */
export const CodeBlock: FC<CodeBlockProps> = ({
  code,
  language,
  className,
}) => {
  const [copied, setCopied] = useState(false)
  const [highlighted, setHighlighted] = useState('')

  // 语法高亮处理
  useEffect(() => {
    if (!code) {
      setHighlighted('')
      return
    }

    try {
      // 如果指定了语言，使用指定语言高亮
      // 否则自动检测
      const result = language
        ? hljs.highlight(code, { language, ignoreIllegals: true })
        : hljs.highlightAuto(code)
      setHighlighted(result.value)
    } catch (error) {
      // 高亮失败时，返回转义的纯文本
      setHighlighted(code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'))
    }
  }, [code, language])

  // 复制到剪贴板
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('复制失败:', error)
    }
  }, [code])

  // 获取显示的语言名称
  const displayLanguage = language?.toLowerCase() || 'text'

  return (
    <div
      className={cn(
        'relative group rounded-lg overflow-hidden',
        'bg-[#0d1117] border border-border',
        className
      )}
    >
      {/* 头部：语言标签和复制按钮 */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-border">
        <span className="text-xs text-muted-foreground font-mono uppercase">
          {displayLanguage}
        </span>
        <button
          onClick={handleCopy}
          className={cn(
            'flex items-center gap-1.5 px-2 py-1 rounded',
            'text-xs text-muted-foreground',
            'hover:text-foreground hover:bg-accent/50',
            'transition-colors duration-200',
            'focus:outline-none focus:ring-1 focus:ring-ring'
          )}
          aria-label={copied ? '已复制' : '复制代码'}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-green-500" />
              <span className="text-green-500">已复制</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>

      {/* 代码内容区域 */}
      <div className="relative overflow-x-auto">
        <pre className="m-0 p-4 text-sm leading-relaxed">
          <code
            className={cn(
              'hljs font-mono block',
              language && `language-${language}`
            )}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
      </div>
    </div>
  )
}

export default CodeBlock
