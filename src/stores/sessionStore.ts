import { create } from 'zustand'

export interface Session {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  tokenStats?: { tokens: number; cost: number; currency: string }
  model?: string
  messageCount: number
}

interface SessionState {
  sessions: Session[]
  activeSessionId: string | null
  setSessions: (sessions: Session[]) => void
  addSession: (session: Session) => void
  removeSession: (id: string) => void
  setActiveSession: (id: string | null) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  createNewSession: (name?: string) => Session
}

// 生成会话名称
const generateSessionName = (): string => {
  const prefixes = ['关于', '探讨', '讨论', '咨询', '分析']
  const topics = ['React', 'TypeScript', '项目设计', 'API 开发', '性能优化', '架构设计', '代码审查']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const topic = topics[Math.floor(Math.random() * topics.length)]
  return `${prefix}${topic}`
}

export const useSessionStore = create<SessionState>()((set) => ({
  sessions: [],
  activeSessionId: null,
  searchQuery: '',

  setSessions: (sessions) => set({ sessions }),
  
  addSession: (session) => set((state) => ({
    sessions: [session, ...state.sessions],
    activeSessionId: session.id,
  })),
  
  removeSession: (id) => set((state) => ({
    sessions: state.sessions.filter((s) => s.id !== id),
    activeSessionId: state.activeSessionId === id ? null : state.activeSessionId,
  })),
  
  setActiveSession: (id) => set({ activeSessionId: id }),
  
  setSearchQuery: (query) => set({ searchQuery: query }),

  createNewSession: (name) => {
    const newSession: Session = {
      id: `session-${crypto.randomUUID()}`,
      title: name || generateSessionName(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    }
    
    set((state) => ({
      sessions: [newSession, ...state.sessions],
      activeSessionId: newSession.id,
    }))
    
    return newSession
  },
}))
