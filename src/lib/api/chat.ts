/**
 * Chat API 集成模块
 * 
 * 提供与后端 SSE 流式聊天的 API 调用功能：
 * - submitPrompt: 发送消息并接收流式响应
 * - abortRun: 中止正在进行的生成
 * - SSE 流解析和事件处理
 */

import type { RuntimeEvent, RuntimeEventType, Attachment } from '@/shared/types'
import { useAuthStore } from '@/stores/authStore'

const API_BASE_URL = '/api'

export type StreamEventHandler = (event: RuntimeEvent) => void
export type StreamErrorHandler = (error: Error) => void
export type StreamCompleteHandler = () => void

export interface PromptOptions {
  attachments?: Attachment[]
}

/**
 * 提交提示词到聊天接口
 * 
 * @param sessionId 会话 ID
 * @param message 用户消息内容
 * @param options 附加选项（如 attachments）
 * @param onEvent 事件处理回调
 * @param onError 错误处理回调
 * @param onComplete 完成回调
 * @returns AbortController 用于中止请求
 */
export async function submitPrompt(
  sessionId: string,
  message: string,
  options: PromptOptions,
  onEvent: StreamEventHandler,
  onError: StreamErrorHandler,
  onComplete: StreamCompleteHandler
): Promise<AbortController> {
  const abortController = new AbortController()
  const token = useAuthStore.getState().token

  try {
    const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, attachments: options.attachments }),
      signal: abortController.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    if (!response.body) {
      throw new Error('Response body is null')
    }

    // 读取 SSE 流
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    const processStream = async () => {
      try {
        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            // 处理缓冲区中剩余的数据
            if (buffer.trim()) {
              parseSSEEvents(buffer, onEvent)
            }
            onComplete()
            break
          }

          // 解码并追加到缓冲区
          buffer += decoder.decode(value, { stream: true })

          // 处理完整的 SSE 事件
          const lines = buffer.split('\n')
          buffer = '' // 清空缓冲区，保留未完整的事件

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i]
            
            // 保留最后一行如果不完整
            if (i === lines.length - 1 && !line.endsWith('\n') && !line.includes('event:') && !line.includes('data:')) {
              buffer = line
              continue
            }

            if (line.trim()) {
              parseSSEEvent(line, onEvent)
            }
          }
        }
      } catch (error) {
        if (error instanceof Error) {
          if (error.name === 'AbortError') {
            // 用户主动中止，触发 stop 事件
            onEvent({
              type: 'stop',
              data: { reason: 'user_aborted' },
            })
            onComplete()
          } else {
            onError(error)
          }
        }
      }
    }

    processStream()
  } catch (error) {
    if (error instanceof Error) {
      onError(error)
    }
  }

  return abortController
}

/**
 * 中止正在进行的生成
 * 
 * @param sessionId 会话 ID
 * @returns Promise<void>
 */
export async function abortRun(sessionId: string): Promise<void> {
  const token = useAuthStore.getState().token
  const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/abort`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to abort run: ${response.status}`)
  }
}

/**
 * 解析 SSE 事件字符串
 * 
 * SSE 格式：
 * event: <event_type>\n
 * data: <json_data>\n\n
 */
function parseSSEEvent(line: string, onEvent: StreamEventHandler): void {
  // 处理事件行
  if (line.startsWith('event:')) {
    const eventType = line.slice(6).trim() as RuntimeEventType
    // 存储事件类型供后续 data 使用
    ;(parseSSEEvent as any)._currentEvent = eventType
    return
  }

  // 处理数据行
  if (line.startsWith('data:')) {
    const dataStr = line.slice(5).trim()
    let data: Record<string, unknown> = {}

    try {
      data = JSON.parse(dataStr)
    } catch {
      // 如果解析失败，将原始字符串作为 content
      data = { content: dataStr }
    }

    const eventType = ((parseSSEEvent as any)._currentEvent || 'text_delta') as RuntimeEventType

    // 重置当前事件类型
    ;(parseSSEEvent as any)._currentEvent = null

    onEvent({
      type: eventType,
      data,
    })
  }
}

/**
 * 解析多个 SSE 事件
 */
function parseSSEEvents(chunk: string, onEvent: StreamEventHandler): void {
  const lines = chunk.split('\n')
  
  for (const line of lines) {
    if (line.trim()) {
      parseSSEEvent(line, onEvent)
    }
  }
}

/**
 * 生成唯一消息 ID
 */
export function generateMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export default {
  submitPrompt,
  abortRun,
  generateMessageId,
}
