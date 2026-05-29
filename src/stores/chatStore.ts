import { create } from 'zustand'
import type { Message, RuntimeEvent, Attachment } from '@/shared/types'
import { submitPrompt, abortRun, generateMessageId } from '@/lib/api/chat'

interface ChatState {
  // 状态
  messages: Message[]
  isStreaming: boolean
  activeSessionId: string | null
  currentAssistantMessageId: string | null
  error: string | null

  // 动作
  setActiveSession: (sessionId: string | null) => void
  submitPrompt: (text: string, attachments?: Attachment[]) => Promise<void>
  handleStreamDelta: (text: string, messageId: string) => void
  completeMessage: (messageId: string) => void
  stopRun: () => void
  failMessage: (messageId: string, error: string) => void
  clearMessages: () => void
  setMessages: (messages: Message[]) => void
}

/**
 * 聊天状态管理 Store
 * 
 * 管理消息列表、流式状态以及与后端的 SSE 集成。
 */
export const useChatStore = create<ChatState>()((set, get) => ({
  // 初始状态
  messages: [],
  isStreaming: false,
  activeSessionId: null,
  currentAssistantMessageId: null,
  error: null,

  /**
   * 设置活动会话
   */
  setActiveSession: (sessionId) => {
    set({
      activeSessionId: sessionId,
      messages: [],
      isStreaming: false,
      currentAssistantMessageId: null,
      error: null,
    })
  },

  /**
   * 提交提示词并启动流式响应
   */
  submitPrompt: async (text, attachments = []) => {
    const state = get()
    const sessionId = state.activeSessionId

    if (!sessionId) {
      set({ error: '没有活动的会话' })
      return
    }

    if (state.isStreaming) {
      set({ error: '正在等待回复，请稍后再试' })
      return
    }

    // 创建用户消息
    const userMessage: Message = {
      id: generateMessageId(),
      sessionId,
      role: 'user',
      content: text,
      status: 'complete',
      attachments: attachments.map((a) => ({
        id: a.id,
        filename: a.filename,
        mimeType: a.mimeType,
        size: a.size,
        previewUrl: a.previewUrl,
        status: a.status,
      })),
      createdAt: Date.now(),
    }

    // 创建助手消息（初始状态为 pending）
    const assistantMessage: Message = {
      id: generateMessageId(),
      sessionId,
      role: 'assistant',
      content: '',
      status: 'pending',
      attachments: [],
      createdAt: Date.now(),
    }

    // 更新状态
    set((state) => ({
      messages: [...state.messages, userMessage, assistantMessage],
      isStreaming: true,
      currentAssistantMessageId: assistantMessage.id,
      error: null,
    }))

    // 启动流式请求
    try {
      await submitPrompt(
        sessionId,
        text,
        { attachments },
        // 事件处理
        (event: RuntimeEvent) => {
          const currentState = get()
          const assistantId = currentState.currentAssistantMessageId

          if (!assistantId) return

          switch (event.type) {
            case 'text_delta': {
              const delta = (event.data.delta ?? event.data.content) as string
              if (delta) {
                get().handleStreamDelta(delta, assistantId)
              }
              break
            }

            case 'complete': {
              get().completeMessage(assistantId)
              break
            }

            case 'error': {
              const errorMsg = (event.data.message as string) || '生成失败'
              get().failMessage(assistantId, errorMsg)
              break
            }

            case 'stop': {
              // 停止生成，但保留已有内容
              get().completeMessage(assistantId)
              break
            }
          }
        },
        // 错误处理
        (error: Error) => {
          const currentState = get()
          const assistantId = currentState.currentAssistantMessageId

          if (assistantId) {
            get().failMessage(assistantId, error.message)
          }
        },
        // 完成处理
        () => {
          set({
            isStreaming: false,
            currentAssistantMessageId: null,
          })
        }
      )
    } catch (error) {
      const currentState = get()
      const assistantId = currentState.currentAssistantMessageId

      if (assistantId) {
        get().failMessage(
          assistantId,
          error instanceof Error ? error.message : '请求失败'
        )
      }

      set({
        isStreaming: false,
        currentAssistantMessageId: null,
      })
    }
  },

  /**
   * 处理流式文本增量
   */
  handleStreamDelta: (text, messageId) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id === messageId) {
          return {
            ...msg,
            content: msg.content + text,
            status: 'streaming',
          }
        }
        return msg
      }),
    }))
  },

  /**
   * 标记消息为已完成
   */
  completeMessage: (messageId) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id === messageId) {
          return {
            ...msg,
            status: 'complete',
          }
        }
        return msg
      }),
      isStreaming: false,
      currentAssistantMessageId: null,
    }))
  },

  /**
   * 停止当前运行
   */
  stopRun: () => {
    const state = get()
    const sessionId = state.activeSessionId
    const assistantId = state.currentAssistantMessageId

    if (!sessionId || !state.isStreaming) return

    // 中止后端运行
    abortRun(sessionId).catch(() => {
      // 忽略中止错误
    })

    // 更新消息状态为已停止
    if (assistantId) {
      set((state) => ({
        messages: state.messages.map((msg) => {
          if (msg.id === assistantId) {
            return {
              ...msg,
              status: 'stopped',
            }
          }
          return msg
        }),
      }))
    }

    set({
      isStreaming: false,
      currentAssistantMessageId: null,
    })
  },

  /**
   * 标记消息为失败
   */
  failMessage: (messageId, error) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id === messageId) {
          return {
            ...msg,
            status: 'failed',
          }
        }
        return msg
      }),
      error,
    }))
  },

  /**
   * 清空消息
   */
  clearMessages: () => {
    set({
      messages: [],
      isStreaming: false,
      currentAssistantMessageId: null,
      error: null,
    })
  },

  /**
   * 设置消息列表
   */
  setMessages: (messages) => {
    set({ messages })
  },
}))

export default useChatStore
