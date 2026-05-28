/**
 * Composer Trigger Parser
 * 检测文本输入框中的触发器（如 `/` 命令、`@` 文件）并维护过滤状态
 */

export interface TriggerMatch {
  /** 是否激活触发器 */
  active: boolean
  /** 触发器字符（如 '/' 或 '@'） */
  trigger: string
  /** 过滤文本（触发器后的内容） */
  filterText: string
  /** 触发器在文本中的范围 [start, end] */
  cursorRange: [number, number]
}

export interface ParseTriggerOptions {
  /** 支持的触发器字符列表 */
  triggers?: string[]
  /** 最大过滤文本长度 */
  maxFilterLength?: number
  /** 是否允许触发器前有空格 */
  requireLeadingSpace?: boolean
}

const DEFAULT_OPTIONS: ParseTriggerOptions = {
  triggers: ['/', '@'],
  maxFilterLength: 50,
  requireLeadingSpace: false,
}

/**
 * 解析文本中的触发器状态
 * @param text - 完整文本内容
 * @param cursorPosition - 当前光标位置
 * @param options - 解析选项
 * @returns TriggerMatch 对象
 */
export function parseTrigger(
  text: string,
  cursorPosition: number,
  options: ParseTriggerOptions = {}
): TriggerMatch {
  const opts = { ...DEFAULT_OPTIONS, ...options }
  const { triggers, maxFilterLength, requireLeadingSpace } = opts

  // 如果光标在文本末尾或文本为空，从光标位置向前查找
  const searchEnd = Math.min(cursorPosition, text.length)
  
  // 从光标位置向前查找，找到第一个触发器字符
  let triggerIndex = -1
  let foundTrigger = ''
  
  for (let i = searchEnd - 1; i >= 0; i--) {
    const char = text[i]
    
    // 如果遇到空白字符，停止搜索
    if (char === ' ' || char === '\n' || char === '\t') {
      break
    }
    
    // 如果找到触发器字符
    if (triggers?.includes(char)) {
      // 检查是否需要前置空格
      if (requireLeadingSpace && i > 0) {
        const prevChar = text[i - 1]
        if (prevChar !== ' ' && prevChar !== '\n' && prevChar !== '\t') {
          // 触发器前没有空格，忽略
          continue
        }
      }
      
      triggerIndex = i
      foundTrigger = char
      break
    }
    
    // 如果遇到非触发器、非空白、非字母数字字符，停止搜索
    if (!/[a-zA-Z0-9]/.test(char)) {
      break
    }
  }
  
  // 没有找到触发器
  if (triggerIndex === -1) {
    return {
      active: false,
      trigger: '',
      filterText: '',
      cursorRange: [-1, -1],
    }
  }
  
  // 提取过滤文本（触发器后到光标位置的内容）
  const filterStart = triggerIndex + 1
  const rawFilterText = text.slice(filterStart, searchEnd)
  
  // 限制过滤文本长度
  const filterText = rawFilterText.slice(0, maxFilterLength)
  
  return {
    active: true,
    trigger: foundTrigger,
    filterText,
    cursorRange: [triggerIndex, searchEnd],
  }
}

/**
 * 检查光标是否仍在触发器范围内
 * @param text - 完整文本内容
 * @param cursorPosition - 当前光标位置
 * @param triggerRange - 触发器范围 [start, end]
 * @returns 是否在范围内
 */
export function isCursorInTriggerRange(
  text: string,
  cursorPosition: number,
  triggerRange: [number, number]
): boolean {
  const [start, end] = triggerRange
  
  // 光标必须在触发器开始位置和结束位置之间
  if (cursorPosition < start || cursorPosition > end) {
    return false
  }
  
  // 检查触发器是否仍然有效（文本未被修改）
  const currentText = text.slice(start, cursorPosition)
  const hasInvalidChar = currentText.split('').some((char, index) => {
    if (index === 0) {
      // 第一个字符应该是触发器
      return !['/', '@'].includes(char)
    }
    // 后续字符应该是字母数字或特定符号
    return !/[a-zA-Z0-9_-]/.test(char)
  })
  
  return !hasInvalidChar
}

/**
 * 计算触发器在文本框中的像素位置
 * @param textarea - textarea 元素
 * @param position - 字符位置
 * @returns { x, y } 坐标
 */
export function getTriggerPosition(
  textarea: HTMLTextAreaElement,
  position: number
): { x: number; y: number } {
  // 创建临时 span 来测量位置
  const text = textarea.value
  const beforeText = text.slice(0, position)
  
  // 创建隐藏的元素来测量
  const mirror = document.createElement('div')
  const style = getComputedStyle(textarea)
  
  // 复制 textarea 的样式
  mirror.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    visibility: hidden;
    white-space: pre-wrap;
    word-wrap: break-word;
    font: ${style.font};
    padding: ${style.padding};
    border: ${style.border};
    width: ${textarea.clientWidth}px;
    line-height: ${style.lineHeight};
    letter-spacing: ${style.letterSpacing};
    box-sizing: border-box;
  `
  
  mirror.textContent = beforeText + '|'
  document.body.appendChild(mirror)
  
  // 获取光标位置
  const range = document.createRange()
  void window.getSelection()
  
  // 使用最后一个字符的位置
  const textNode = mirror.firstChild as Text
  range.setStart(textNode, beforeText.length)
  range.setEnd(textNode, beforeText.length + 1)
  
  const rect = range.getBoundingClientRect()
  const textareaRect = textarea.getBoundingClientRect()
  
  document.body.removeChild(mirror)
  
  return {
    x: rect.left - textareaRect.left + textarea.scrollLeft,
    y: rect.bottom - textareaRect.top + textarea.scrollTop,
  }
}

/**
 * 更简单的位置计算方法 - 使用光标坐标
 * @param textarea - textarea 元素
 * @returns { x, y } 坐标（相对于 textarea）
 */
export function getCaretCoordinates(textarea: HTMLTextAreaElement): { x: number; y: number } {
  const selectionStart = textarea.selectionStart || 0
  const selectionEnd = textarea.selectionEnd || 0
  
  // 保存当前值
  const value = textarea.value
  
  // 在光标位置插入一个标记
  const marker = '\u200B'
  const beforeText = value.slice(0, selectionStart)
  const afterText = value.slice(selectionEnd)
  
  textarea.value = beforeText + marker + afterText
  
  // 创建 range 来获取位置
  void textarea.getBoundingClientRect()
  let x = 0
  let y = 0
  
  // 使用更简单的方法：基于行数和字符位置估算
  const lines = beforeText.split('\n')
  const currentLineIndex = lines.length - 1
  const currentLineText = lines[currentLineIndex]
  
  // 获取 textarea 的样式
  const style = getComputedStyle(textarea)
  const lineHeight = parseInt(style.lineHeight) || 20
  const paddingLeft = parseInt(style.paddingLeft) || 0
  const paddingTop = parseInt(style.paddingTop) || 0
  
  // 估算字符宽度（使用平均字符宽度）
  const avgCharWidth = parseInt(style.fontSize) * 0.6
  
  // 计算位置
  x = paddingLeft + currentLineText.length * avgCharWidth
  y = paddingTop + (currentLineIndex + 1) * lineHeight
  
  // 恢复原始值
  textarea.value = value
  textarea.selectionStart = selectionStart
  textarea.selectionEnd = selectionEnd
  
  return { x, y }
}

/**
 * 获取 textarea 中某字符位置的坐标
 * @param textarea - textarea 元素
 * @param position - 字符位置
 * @returns { x, y } 坐标（相对于视口）
 */
export function getTextPosition(
  textarea: HTMLTextAreaElement,
  position: number
): { x: number; y: number } {
  const text = textarea.value
  const beforeText = text.slice(0, position)
  const lines = beforeText.split('\n')
  
  const style = getComputedStyle(textarea)
  const lineHeight = parseInt(style.lineHeight) || 20
  const paddingLeft = parseInt(style.paddingLeft) || 8
  const paddingTop = parseInt(style.paddingTop) || 8
  const fontSize = parseInt(style.fontSize) || 14
  
  const currentLine = lines.length - 1
  const currentLineText = lines[currentLine]
  
  // 获取 textarea 的位置
  const textareaRect = textarea.getBoundingClientRect()
  
  // 估算位置
  const avgCharWidth = fontSize * 0.6
  const x = textareaRect.left + paddingLeft + currentLineText.length * avgCharWidth - textarea.scrollLeft
  const y = textareaRect.top + paddingTop + (currentLine + 1) * lineHeight - textarea.scrollTop
  
  return { x, y }
}
