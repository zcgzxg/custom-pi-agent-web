import { useQuery } from '@tanstack/react-query'
import type { Model } from '@/stores/modelStore'

const fetchModels = async (): Promise<Model[]> => {
  const response = await fetch('/api/models')
  if (!response.ok) {
    throw new Error(`Failed to fetch models: ${response.status} ${response.statusText}`)
  }
  return response.json()
}

export function useModels() {
  const query = useQuery<Model[], Error>({
    queryKey: ['models'],
    queryFn: fetchModels,
    // 禁用自动 refetch，防止无限循环
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity,
  })

  return {
    models: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  }
}
