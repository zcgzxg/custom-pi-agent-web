import { create } from 'zustand'

const getStoredAuth = (): { token: string | null; isAuthenticated: boolean } => {
  try {
    const raw = localStorage.getItem('pi-auth-storage')
    if (!raw) {
      // Fallback: check window-level injection
      const winToken = (globalThis as any).__PRE_AUTH_TOKEN__
      if (winToken) {
        return { token: winToken, isAuthenticated: true }
      }
      return { token: null, isAuthenticated: false }
    }
    const parsed = JSON.parse(raw)
    return {
      token: parsed.state?.token || null,
      isAuthenticated: parsed.state?.isAuthenticated || false,
    }
  } catch {
    return { token: null, isAuthenticated: false }
  }
}

const initialAuth = getStoredAuth()

interface AuthState {
  isAuthenticated: boolean
  token: string | null
  login: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: initialAuth.isAuthenticated,
  token: initialAuth.token,
  login: (token) => {
    localStorage.setItem('pi-auth-storage', JSON.stringify({
      state: { token, isAuthenticated: true },
      version: 0,
    }))
    set({ isAuthenticated: true, token })
  },
  logout: () => {
    localStorage.removeItem('pi-auth-storage')
    set({ isAuthenticated: false, token: null })
  },
}))
