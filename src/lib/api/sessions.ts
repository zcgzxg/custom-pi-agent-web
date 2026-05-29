/**
 * Session API integration module
 * 
 * Provides API calls for session management:
 * - fetchSessions: get session list
 * - createSessionApi: create new session
 * - deleteSessionApi: delete session
 * - fetchMessages: get messages for a session
 */

import { useAuthStore } from '@/stores/authStore'
import type { Session } from '@/stores/sessionStore'
import type { Message } from '@/shared/types'

const API_BASE_URL = '/api'

export async function fetchSessions(): Promise<Session[]> {
  const token = useAuthStore.getState().token
  const response = await fetch(`${API_BASE_URL}/sessions`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch sessions: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

export async function createSessionApi(): Promise<Session> {
  const token = useAuthStore.getState().token
  const response = await fetch(`${API_BASE_URL}/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({}),
  })
  if (!response.ok) {
    throw new Error(`Failed to create session: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

export async function deleteSessionApiCall(id: string): Promise<void> {
  const token = useAuthStore.getState().token
  const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to delete session: ${response.status} ${response.statusText}`)
  }
}

export async function fetchMessages(sessionId: string): Promise<Message[]> {
  const token = useAuthStore.getState().token
  const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}/messages`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch messages: ${response.status} ${response.statusText}`)
  }
  return response.json()
}
