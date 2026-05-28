import { create } from 'zustand'

export interface Session {
  id: string
  name: string
  createdAt: number
  updatedAt: number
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
  // 初始状态：包含一些模拟数据
  sessions: [
    {
      id: 'session-1',
      name: '关于 React 的讨论',
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 3600000,
      messageCount: 12,
    },
    {
      id: 'session-2',
      name: '项目架构设计',
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 3,
      messageCount: 8,
    },
    {
      id: 'session-3',
      name: 'API 设计规范',
      createdAt: Date.now() - 86400000 * 10,
      updatedAt: Date.now() - 86400000 * 7,
      messageCount: 24,
    },
  ],
  activeSessionId: 'session-1',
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
      name: name || generateSessionName(),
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
