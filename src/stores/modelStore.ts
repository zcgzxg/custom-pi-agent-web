import { create } from 'zustand'

export interface Model {
  id: string
  name: string
  provider: string
  contextLength?: number
}

interface ModelState {
  models: Model[]
  selectedModelId: string | null
  setModels: (models: Model[]) => void
  setSelectedModel: (id: string) => void
  getSelectedModel: () => Model | undefined
}

// 默认模型列表（用于初始状态）
const defaultModels: Model[] = [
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
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    contextLength: 128000,
  },
]

export const useModelStore = create<ModelState>()((set, get) => ({
  models: defaultModels,
  selectedModelId: 'claude-3-5-sonnet',

  setModels: (models) => set({ models }),
  
  setSelectedModel: (id) => set({ selectedModelId: id }),
  
  getSelectedModel: () => {
    const state = get()
    return state.models.find((m) => m.id === state.selectedModelId)
  },
}))
