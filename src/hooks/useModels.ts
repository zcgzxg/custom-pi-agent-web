import { useQuery } from '@tanstack/react-query'
import { useRef } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useModelStore } from '@/stores/modelStore'
import type { Model } from '@/stores/modelStore'

const fetchModels = async (): Promise<Model[]> => {
  const token = useAuthStore.getState().token
  const response = await fetch('/api/models', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch models: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

export function useModels() {
  const { setModels, setSelectedModel } = useModelStore()
  const { token } = useAuthStore()
  const initializedRef = useRef(false)

  const query = useQuery<Model[], Error>({
    queryKey: ['models', token],
    queryFn: fetchModels,
    enabled: !!token,
    // 禁用自动 refetch，防止无限循环
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  // 模型数据加载后同步到 store（仅初始化一次）
  const models = query.data ?? []
  if (models.length > 0 && !initializedRef.current) {
    initializedRef.current = true
    setModels(models)
    // 自动选择默认模型
    const defaultModel = models.find((m) => m.isDefault)
    if (defaultModel) {
      setSelectedModel(defaultModel.id)
    } else {
      setSelectedModel(models[0].id)
    }
  }

  return {
    models,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  }
}
