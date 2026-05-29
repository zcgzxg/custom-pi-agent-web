import { create } from 'zustand'

export interface Model {
  id: string
  name: string
  provider: string
  contextLength?: number
  isDefault?: boolean
}

interface ModelState {
  models: Model[]
  selectedModelId: string | null
  setModels: (models: Model[]) => void
  setSelectedModel: (id: string) => void
  getSelectedModel: () => Model | undefined
}

export const useModelStore = create<ModelState>()((set, get) => ({
  models: [],
  selectedModelId: null,

  setModels: (models) => set({ models }),
  
  setSelectedModel: (id) => set({ selectedModelId: id }),
  
  getSelectedModel: () => {
    const state = get()
    return state.models.find((m) => m.id === state.selectedModelId)
  },
}))
