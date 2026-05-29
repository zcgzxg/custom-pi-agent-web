import { useAuthStore } from '@/stores/authStore'

/**
 * 获取当前认证token
 */
export function getAuthToken(): string | null {
  return useAuthStore.getState().token
}

/**
 * 创建带认证头的请求配置
 */
export function createAuthHeaders(): HeadersInit {
  const token = getAuthToken()
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}
