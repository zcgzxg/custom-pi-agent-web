/**
 * RichMessage 组件
 * 
 * 提供富文本消息渲染，支持：
 * - Markdown / GFM 语法（段落、列表、表格、链接等）
 * - 自定义代码块渲染（语法高亮 + 复制）
 * - 自定义图片渲染（加载状态 + 错误处理）
 * - 链接在新标签页打开
 * - 支持内联代码、围栏代码块、引用、分隔线等
 */

import { FC } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'
import { cn } from '@/lib'
import { CodeBlock } from './CodeBlock'
import { ImageOutput } from './ImageOutput'

export interface RichMessageProps {
  /** Markdown 内容 */
  content: string
  /** 自定义类名 */
  className?: string
}

/**
 * 富文本消息组件
 * 
 * 使用 react-markdown 渲染 Markdown 内容，支持 GFM 扩展。
 * 为代码块、图片、链接提供自定义渲染器。
 */
export const RichMessage: FC<RichMessageProps> = ({
  content,
  className,
}) => {
  // 自定义渲染器
  const components: Components = {
    // 代码块渲染
    code({ className: codeClassName, children, ...props }) {
      const match = /language-(\w+)/.exec(codeClassName || '')
      const language = match ? match[1] : undefined
      const code = String(children).replace(/\n$/, '')

      // 内联代码
      if (!codeClassName) {
        return (
          <code
            className={cn(
              'px-1.5 py-0.5 rounded-md',
              'bg-muted text-foreground',
              'font-mono text-sm'
            )}
            {...props}
          >
            {children}
          </code>
        )
      }

      // 围栏代码块
      return <CodeBlock code={code} language={language} />
    },

    // 图片渲染
    img({ src, alt }) {
      if (!src) return null
      return (
        <ImageOutput
          src={src}
          alt={alt || ''}
          className="my-4"
          maxWidth="600px"
        />
      )
    },

    // 链接渲染（在新标签页打开）
    a({ href, children, ...props }) {
      const isExternal = href?.startsWith('http') || href?.startsWith('//')
      return (
        <a
          href={href}
          className={cn(
            'text-primary underline-offset-2 hover:underline',
            'transition-colors duration-200'
          )}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          {...props}
        >
          {children}
        </a>
      )
    },

    // 段落渲染
    p({ children, ...props }) {
      return (
        <p className="mb-4 last:mb-0 leading-relaxed" {...props}>
          {children}
        </p>
      )
    },

    // 标题渲染
    h1({ children, ...props }) {
      return (
        <h1
          className="text-2xl font-bold mt-6 mb-4 leading-tight"
          {...props}
        >
          {children}
        </h1>
      )
    },
    h2({ children, ...props }) {
      return (
        <h2
          className="text-xl font-semibold mt-5 mb-3 leading-tight"
          {...props}
        >
          {children}
        </h2>
      )
    },
    h3({ children, ...props }) {
      return (
        <h3
          className="text-lg font-semibold mt-4 mb-2 leading-tight"
          {...props}
        >
          {children}
        </h3>
      )
    },
    h4({ children, ...props }) {
      return (
        <h4
          className="text-base font-semibold mt-4 mb-2 leading-tight"
          {...props}
        >
          {children}
        </h4>
      )
    },
    h5({ children, ...props }) {
      return (
        <h5
          className="text-sm font-semibold mt-3 mb-2 leading-tight"
          {...props}
        >
          {children}
        </h5>
      )
    },
    h6({ children, ...props }) {
      return (
        <h6
          className="text-xs font-semibold mt-3 mb-2 leading-tight uppercase tracking-wide"
          {...props}
        >
          {children}
        </h6>
      )
    },

    // 无序列表
    ul({ children, ...props }) {
      return (
        <ul
          className="mb-4 ml-4 list-disc space-y-1"
          {...props}
        >
          {children}
        </ul>
      )
    },

    // 有序列表
    ol({ children, ...props }) {
      return (
        <ol
          className="mb-4 ml-4 list-decimal space-y-1"
          {...props}
        >
          {children}
        </ol>
      )
    },

    // 列表项
    li({ children, ...props }) {
      return (
        <li className="leading-relaxed" {...props}>
          {children}
        </li>
      )
    },

    // 引用块
    blockquote({ children, ...props }) {
      return (
        <blockquote
          className={cn(
            'mb-4 pl-4 border-l-2 border-primary/50',
            'text-muted-foreground italic'
          )}
          {...props}
        >
          {children}
        </blockquote>
      )
    },

    // 水平分隔线
    hr({ ...props }) {
      return (
        <hr
          className="my-6 border-t border-border"
          {...props}
        />
      )
    },

    // 表格
    table({ children, ...props }) {
      return (
        <div className="overflow-x-auto mb-4">
          <table
            className="w-full border-collapse text-sm"
            {...props}
          >
            {children}
          </table>
        </div>
      )
    },

    // 表头
    thead({ children, ...props }) {
      return (
        <thead
          className="bg-muted border-b border-border"
          {...props}
        >
          {children}
        </thead>
      )
    },

    // 表体
    tbody({ children, ...props }) {
      return (
        <tbody className="divide-y divide-border" {...props}>
          {children}
        </tbody>
      )
    },

    // 表格行
    tr({ children, ...props }) {
      return (
        <tr className="border-b border-border last:border-0" {...props}>
          {children}
        </tr>
      )
    },

    // 表头单元格
    th({ children, ...props }) {
      return (
        <th
          className="px-4 py-2 text-left font-semibold text-foreground"
          {...props}
        >
          {children}
        </th>
      )
    },

    // 表格单元格
    td({ children, ...props }) {
      return (
        <td
          className="px-4 py-2 text-muted-foreground"
          {...props}
        >
          {children}
        </td>
      )
    },

    // 强调（斜体）
    em({ children, ...props }) {
      return (
        <em className="italic" {...props}>
          {children}
        </em>
      )
    },

    // 加粗
    strong({ children, ...props }) {
      return (
        <strong className="font-semibold" {...props}>
          {children}
        </strong>
      )
    },

    // 删除线
    del({ children, ...props }) {
      return (
        <del className="line-through text-muted-foreground" {...props}>
          {children}
        </del>
      )
    },
  }

  return (
    <div className={cn('prose prose-sm dark:prose-invert max-w-none', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

export default RichMessage
