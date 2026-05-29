import { FC, useCallback, useEffect } from 'react'
import { MessageSquare, Plus } from 'lucide-react'
import {
  AppShell,
  Header,
  Sidebar,
  MainContent,
  ChatArea,
  ComposerDock,
} from '@/components/layout'
import { Button } from '@/components/ui/Button'
import { Composer } from '@/components/composer'
import { MessageList } from '@/components/messages'
import { useSessionStore } from '@/stores/sessionStore'
import { useChatStore } from '@/stores/chatStore'
import { useAttachmentStore } from '@/stores/attachmentStore'
import { useSessions } from '@/hooks/useSessions'
import { cn } from '@/lib'

export const ChatPage: FC = () => {
  const { activeSessionId, sessions } = useSessionStore()
  const { createSession } = useSessions()
  const {
    messages,
    isStreaming,
    setActiveSession,
    submitPrompt,
    stopRun,
  } = useChatStore()
  const { getReadyAttachments, clearAll } = useAttachmentStore()

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  // 同步活动会话到 chat store
  useEffect(() => {
    if (activeSessionId) {
      setActiveSession(activeSessionId)
    }
  }, [activeSessionId, setActiveSession])

  // 提交消息处理
  const handleSubmit = useCallback(
    async (text: string) => {
      if (!activeSessionId) return
      const readyDrafts = getReadyAttachments()
      // 映射为 Attachment 类型（去掉 File 等 draft 专属字段）
      const readyAttachments = readyDrafts.map((a) => ({
        id: a.id,
        filename: a.filename,
        mimeType: a.mimeType,
        size: a.size,
        previewUrl: a.previewUrl ?? undefined,
        status: a.status,
      }))
      await submitPrompt(text, readyAttachments)
      if (readyDrafts.length > 0) {
        clearAll()
      }
    },
    [activeSessionId, submitPrompt, getReadyAttachments, clearAll]
  )

  // 停止生成处理
  const handleStop = useCallback(() => {
    stopRun()
  }, [stopRun])

  // 复制消息内容
  const handleCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      // 可以在这里添加 toast 提示
    })
  }, [])

  // 重试消息
  const handleRetry = useCallback(
    (messageId: string) => {
      // 找到失败的助手消息，重新生成
      const failedMessage = messages.find(
        (m) => m.id === messageId && m.role === 'assistant'
      )
      if (failedMessage) {
        // 找到对应的用户消息
        const messageIndex = messages.findIndex((m) => m.id === messageId)
        const userMessage = messages
          .slice(0, messageIndex)
          .reverse()
          .find((m) => m.role === 'user')

        if (userMessage) {
          submitPrompt(userMessage.content)
        }
      }
    },
    [messages, submitPrompt]
  )

  return (
    <AppShell>
      {/* 侧边栏 - 桌面端显示 */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* 主内容区域 */}
      <MainContent>
        {/* 顶部导航栏 */}
        <Header />

        {/* 聊天区域 */}
        <ChatArea>
          {activeSession ? (
            // 有活动会话时显示消息列表
            <MessageList
              messages={messages}
              isStreaming={isStreaming}
              onCopy={handleCopy}
              onRetry={handleRetry}
            />
          ) : (
            // 无活动会话时的空状态
            <div className="flex flex-1 flex-col items-center justify-center p-8">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <MessageSquare className="h-8 w-8 text-primary" />
              </div>
              <h2 className="mb-2 text-lg font-semibold">开始对话</h2>
              <p className="mb-6 max-w-xs text-center text-sm text-muted-foreground">
                选择一个会话或创建新会话开始与 AI 助手交流
              </p>
              <Button onClick={() => createSession()} className="gap-2">
                <Plus className="h-4 w-4" />
                新建会话
              </Button>
            </div>
          )}
        </ChatArea>

        {/* Composer 停靠区 */}
        <ComposerDock>
          <div className="mx-auto max-w-3xl">
            {activeSession ? (
              <Composer
                onSubmit={handleSubmit}
                onStop={handleStop}
                disabled={!activeSessionId}
                placeholder="发送消息给 AI 助手..."
              />
            ) : (
              <div
                className={cn(
                  'rounded-lg border bg-secondary/50 p-4',
                  'text-center text-sm text-muted-foreground'
                )}
              >
                选择一个会话开始对话
              </div>
            )}
          </div>
        </ComposerDock>
      </MainContent>
    </AppShell>
  )
}

export default ChatPage
