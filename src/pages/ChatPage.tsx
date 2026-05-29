import { FC, useCallback, useEffect, useRef } from 'react'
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
import { useSessions, loadSessionMessages } from '@/hooks/useSessions'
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
    setMessages,
    clearMessages,
  } = useChatStore()
  const { getReadyAttachments, clearAll } = useAttachmentStore()
  const loadingRef = useRef<string | null>(null)

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  useEffect(() => {
    if (activeSessionId) {
      setActiveSession(activeSessionId)

      if (loadingRef.current === activeSessionId) return
      loadingRef.current = activeSessionId

      loadSessionMessages(activeSessionId)
        .then((msgs) => {
          if (Array.isArray(msgs) && msgs.length > 0) {
            setMessages(msgs)
          } else {
            clearMessages()
          }
        })
        .catch(() => {
          clearMessages()
        })
    }
  }, [activeSessionId, setActiveSession, setMessages, clearMessages])

  const handleSubmit = useCallback(
    async (text: string) => {
      if (!activeSessionId) return
      const readyDrafts = getReadyAttachments()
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

  const handleStop = useCallback(() => {
    stopRun()
  }, [stopRun])

  const handleCopy = useCallback((content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      // toast
    })
  }, [])

  const handleRetry = useCallback(
    (messageId: string) => {
      const failedMessage = messages.find(
        (m) => m.id === messageId && m.role === 'assistant'
      )
      if (failedMessage) {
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
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      <MainContent>
        <Header />

        <ChatArea>
          {activeSession ? (
            <MessageList
              messages={messages}
              isStreaming={isStreaming}
              onCopy={handleCopy}
              onRetry={handleRetry}
            />
          ) : (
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
                选择一个会话或点击左侧「新建会话」开始对话
              </div>
            )}
          </div>
        </ComposerDock>
      </MainContent>
    </AppShell>
  )
}

export default ChatPage
