import { useQuery } from '@tanstack/react-query'
import { useModelStore } from '@/stores/modelStore'
import type { Model } from '@/stores/modelStore'

// 模拟 API 调用
const fetchModels = async (): Promise<Model[]> => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  
  return [
    {
      id: 'claude-3-5-sonnet',
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      contextLength: 200000,
    },
    {
      id: 'claude-3-opus',
      name: 'Claude 3 Opus',
      provider: 'Anthropic',
      contextLength: 200000,
    },
    {
      id: 'claude-3-sonnet',
      name: 'Claude 3 Sonnet',
      provider: 'Anthropic',
      contextLength: 200000,
    },
    {
      id: 'claude-3-haiku',
      name: 'Claude 3 Haiku',
      provider: 'Anthropic',
      contextLength: 200000,
    },
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      provider: 'OpenAI',
      contextLength: 128000,
    },
    {
      id: 'gpt-4-turbo',
      name: 'GPT-4 Turbo',
      provider: 'OpenAI',
      contextLength: 128000,
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      contextLength: 16385,
    },
  ]
}

export function useModels() {
  const { setModels, setSelectedModel } = useModelStore()

  const query = useQuery<Model[], Error>({
    queryKey: ['models'],
    queryFn: fetchModels,
  })

  // 同步到 store
  const models = query.data ?? []
  if (models.length > 0) {
    setModels(models)
    // 默认选择第一个模型（如果还没有选中）
    const state = useModelStore.getState()
    if (!state.selectedModelId) {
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
