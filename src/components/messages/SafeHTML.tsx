/**
 * SafeHTML 组件
 * 
 * 提供安全的 HTML 渲染，支持：
 * - 默认转义原始 HTML
 * - 可选的 DOMPurify 净化渲染
 * - 渲染错误的边界处理
 */

import { FC, useMemo } from 'react'
import DOMPurify, { type Config } from 'dompurify'
import { cn } from '@/lib'

export interface SafeHTMLProps {
  /** HTML 内容 */
  html: string
  /** 是否允许渲染 HTML（默认 false，会转义） */
  allowHTML?: boolean
  /** 自定义类名 */
  className?: string
  /** DOMPurify 配置选项 */
  purifyOptions?: Config
}

/**
 * 默认的 DOMPurify 配置
 * 只允许安全的标签和属性
 */
const DEFAULT_PURIFY_CONFIG: Config = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
    'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'code', 'pre',
    'span', 'div', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
  ],
  ALLOWED_ATTR: ['href', 'title', 'target', 'class', 'id'],
  ALLOW_DATA_ATTR: false,
  SANITIZE_DOM: true,
}

/**
 * 将 HTML 转义为纯文本
 */
const escapeHTML = (html: string): string => {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

/**
 * 安全 HTML 组件
 * 
 * 默认情况下转义 HTML，避免 XSS 攻击。
 * 当 allowHTML 为 true 时，使用 DOMPurify 净化后渲染。
 */
export const SafeHTML: FC<SafeHTMLProps> = ({
  html,
  allowHTML = false,
  className,
  purifyOptions,
}) => {
  const sanitizedHTML = useMemo(() => {
    if (!html) return ''

    if (!allowHTML) {
      // 默认模式：转义 HTML
      return escapeHTML(html)
    }

    try {
      // 净化模式：使用 DOMPurify 清理 HTML
      const options = purifyOptions || DEFAULT_PURIFY_CONFIG
      return DOMPurify.sanitize(html, options)
    } catch (error) {
      console.error('HTML 净化失败:', error)
      // 净化失败时回退到转义模式
      return escapeHTML(html)
    }
  }, [html, allowHTML, purifyOptions])

  // 如果不允许 HTML，渲染为纯文本
  if (!allowHTML) {
    return (
      <span className={cn('whitespace-pre-wrap', className)}>
        {sanitizedHTML}
      </span>
    )
  }

  // 允许 HTML 时，渲染净化后的内容
  return (
    <div
      className={cn('prose prose-sm dark:prose-invert max-w-none', className)}
      dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
    />
  )
}

/**
 * 带错误边界的 SafeHTML 包装组件
 * 
 * 捕获渲染过程中的错误，防止整个应用崩溃
 */
export const SafeHTMLWithErrorBoundary: FC<SafeHTMLProps> = (props) => {
  return (
    <SafeHTMLErrorBoundary>
      <SafeHTML {...props} />
    </SafeHTMLErrorBoundary>
  )
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

/**
 * 简单的错误边界组件
 */
class SafeHTMLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('SafeHTML 渲染错误:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm">
          <p className="font-medium">内容渲染失败</p>
          <p className="text-xs mt-1 opacity-80">
            {this.state.error?.message || '未知错误'}
          </p>
        </div>
      )
    }

    return this.props.children
  }
}

import React from 'react'

export default SafeHTML
