/**
 * Command and Skill Suggestions Module
 * 从网关加载命令/技能，合并本地 UI 命令，提供统一的建议接口
 */

import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'

// 命令类型
export type CommandCategory = 'ui' | 'gateway' | 'skill' | 'file'

export interface CommandSuggestion {
  /** 命令唯一标识 */
  id: string
  /** 显示名称 */
  name: string
  /** 描述 */
  description: string
  /** 分类 */
  category: CommandCategory
  /** 触发前缀 */
  trigger: string
  /** 插入文本（选中后插入到输入框） */
  insertText?: string
  /** 是否执行本地操作 */
  isLocalAction?: boolean
  /** 本地操作类型 */
  localAction?: string
  /** 图标 */
  icon?: string
  /** 关键词（用于搜索） */
  keywords?: string[]
}

// 本地 UI 命令
export const LOCAL_UI_COMMANDS: CommandSuggestion[] = [
  {
    id: 'model',
    name: 'model',
    description: '切换 AI 模型',
    category: 'ui',
    trigger: '/',
    insertText: '/model ',
    isLocalAction: true,
    localAction: 'openModelSelector',
    icon: 'Cpu',
    keywords: ['model', '模型', '切换模型', 'switch model'],
  },
  {
    id: 'clear',
    name: 'clear',
    description: '清空当前对话',
    category: 'ui',
    trigger: '/',
    insertText: '/clear ',
    isLocalAction: true,
    localAction: 'clearChat',
    icon: 'Trash2',
    keywords: ['clear', '清空', '清除', 'clean'],
  },
  {
    id: 'file',
    name: 'file',
    description: '添加文件到对话',
    category: 'ui',
    trigger: '/',
    insertText: '/file ',
    isLocalAction: true,
    localAction: 'openFilePicker',
    icon: 'FilePlus',
    keywords: ['file', '文件', '附件', 'attach'],
  },
  {
    id: 'help',
    name: 'help',
    description: '显示帮助信息',
    category: 'ui',
    trigger: '/',
    insertText: '/help ',
    isLocalAction: true,
    localAction: 'showHelp',
    icon: 'HelpCircle',
    keywords: ['help', '帮助', '指南', 'guide'],
  },
  {
    id: 'settings',
    name: 'settings',
    description: '打开设置',
    category: 'ui',
    trigger: '/',
    insertText: '/settings ',
    isLocalAction: true,
    localAction: 'openSettings',
    icon: 'Settings',
    keywords: ['settings', '设置', '配置', 'config'],
  },
]

// 从网关获取命令的接口
interface GatewayCommand {
  id: string
  name: string
  description: string
  command: string
  category?: string
}

// 缓存时间（毫秒）
const CACHE_TIME = 5 * 60 * 1000 // 5 分钟

/**
 * 从网关 API 获取命令列表
 */
async function fetchGatewayCommands(): Promise<CommandSuggestion[]> {
  try {
    const token = useAuthStore.getState().token
    const response = await fetch('/api/commands', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    
    if (!response.ok) {
      // 如果 API 不存在或出错，返回空数组
      if (response.status === 404) {
        console.warn('Gateway commands API not available')
        return []
      }
      throw new Error(`Failed to fetch commands: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    if (!Array.isArray(data)) {
      console.warn('Invalid commands response format')
      return []
    }
    
    return data.map((cmd: GatewayCommand) => ({
      id: `gateway-${cmd.id}`,
      name: cmd.name || cmd.command,
      description: cmd.description,
      category: 'gateway' as CommandCategory,
      trigger: '/',
      insertText: `/${cmd.command || cmd.name} `,
      icon: 'Zap',
      keywords: [cmd.name, cmd.command, ...(cmd.category ? [cmd.category] : [])],
    }))
  } catch (error) {
    console.error('Error fetching gateway commands:', error)
    return []
  }
}

/**
 * 从网关 API 获取技能列表
 */
async function fetchGatewaySkills(): Promise<CommandSuggestion[]> {
  try {
    const token = useAuthStore.getState().token
    const response = await fetch('/api/skills', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    
    if (!response.ok) {
      // 如果 API 不存在或出错，返回空数组
      if (response.status === 404) {
        console.warn('Gateway skills API not available')
        return []
      }
      throw new Error(`Failed to fetch skills: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    if (!Array.isArray(data)) {
      console.warn('Invalid skills response format')
      return []
    }
    
    return data.map((skill: GatewayCommand) => ({
      id: `skill-${skill.id}`,
      name: skill.name,
      description: skill.description,
      category: 'skill' as CommandCategory,
      trigger: '/',
      insertText: `/${skill.name} `,
      icon: 'Sparkles',
      keywords: [skill.name, skill.description, ...(skill.category ? [skill.category] : [])],
    }))
  } catch (error) {
    console.error('Error fetching gateway skills:', error)
    return []
  }
}

/**
 * 获取所有命令（本地 + 网关）
 * 合并并去重
 */
export async function getAllCommands(): Promise<CommandSuggestion[]> {
  const [gatewayCommands, gatewaySkills] = await Promise.all([
    fetchGatewayCommands(),
    fetchGatewaySkills(),
  ])
  
  // 合并所有命令
  const allCommands = [
    ...LOCAL_UI_COMMANDS,
    ...gatewayCommands,
    ...gatewaySkills,
  ]
  
  // 去重（基于 name）
  const uniqueCommands = new Map<string, CommandSuggestion>()
  allCommands.forEach((cmd) => {
    if (!uniqueCommands.has(cmd.name)) {
      uniqueCommands.set(cmd.name, cmd)
    }
  })
  
  return Array.from(uniqueCommands.values())
}

/**
 * React Query hook 用于获取命令
 */
export function useCommands() {
  return useQuery({
    queryKey: ['commands'],
    queryFn: getAllCommands,
    staleTime: CACHE_TIME,
    gcTime: CACHE_TIME * 2,
    retry: 1,
  })
}

/**
 * 过滤命令
 * @param commands - 命令列表
 * @param filterText - 过滤文本
 * @param limit - 返回数量限制
 * @returns 过滤后的命令列表
 */
export function filterCommands(
  commands: CommandSuggestion[],
  filterText: string,
  limit: number = 10
): CommandSuggestion[] {
  if (!filterText.trim()) {
    // 无过滤时按分类排序返回
    return commands.slice(0, limit)
  }
  
  const query = filterText.toLowerCase().trim()
  
  const scored = commands.map((cmd) => {
    let score = 0
    const name = cmd.name.toLowerCase()
    const desc = cmd.description.toLowerCase()
    const keywords = cmd.keywords?.map((k) => k.toLowerCase()) || []
    
    // 名称匹配得分最高
    if (name === query) {
      score += 100
    } else if (name.startsWith(query)) {
      score += 80
    } else if (name.includes(query)) {
      score += 60
    }
    
    // 关键词匹配
    if (keywords.some((k) => k === query)) {
      score += 50
    } else if (keywords.some((k) => k.startsWith(query))) {
      score += 40
    } else if (keywords.some((k) => k.includes(query))) {
      score += 30
    }
    
    // 描述匹配
    if (desc.includes(query)) {
      score += 20
    }
    
    // 本地命令略微优先
    if (cmd.category === 'ui') {
      score += 5
    }
    
    return { cmd, score }
  })
  
  // 按得分排序并返回
  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.cmd)
}

/**
 * 按分类分组命令
 * @param commands - 命令列表
 * @returns 分组后的命令
 */
export function groupCommandsByCategory(
  commands: CommandSuggestion[]
): Record<string, CommandSuggestion[]> {
  const groups: Record<string, CommandSuggestion[]> = {
    ui: [],
    gateway: [],
    skill: [],
    file: [],
  }
  
  commands.forEach((cmd) => {
    const category = cmd.category || 'gateway'
    if (!groups[category]) {
      groups[category] = []
    }
    groups[category].push(cmd)
  })
  
  return groups
}

/**
 * 获取本地操作处理函数
 * @param action - 本地操作名称
 * @returns 处理函数或 null
 */
export function getLocalActionHandler(action: string): (() => void) | null {
  const handlers: Record<string, () => void> = {
    openModelSelector: () => {
      // 触发模型选择器打开事件
      window.dispatchEvent(new CustomEvent('pi:open-model-selector'))
    },
    clearChat: () => {
      // 触发清空对话事件
      window.dispatchEvent(new CustomEvent('pi:clear-chat'))
    },
    openFilePicker: () => {
      // 触发文件选择器打开事件
      window.dispatchEvent(new CustomEvent('pi:open-file-picker'))
    },
    showHelp: () => {
      // 触发帮助显示事件
      window.dispatchEvent(new CustomEvent('pi:show-help'))
    },
    openSettings: () => {
      // 触发设置打开事件
      window.dispatchEvent(new CustomEvent('pi:open-settings'))
    },
  }
  
  return handlers[action] || null
}

/**
 * 执行本地命令
 * @param command - 命令对象
 * @returns 是否成功执行
 */
export function executeLocalCommand(command: CommandSuggestion): boolean {
  if (!command.isLocalAction || !command.localAction) {
    return false
  }
  
  const handler = getLocalActionHandler(command.localAction)
  if (handler) {
    handler()
    return true
  }
  
  return false
}

// 分类显示名称映射
export const CATEGORY_LABELS: Record<CommandCategory, string> = {
  ui: '界面命令',
  gateway: 'Pi 命令',
  skill: '技能',
  file: '文件',
}

// 分类图标映射（使用 Lucide 图标名称）
export const CATEGORY_ICONS: Record<CommandCategory, string> = {
  ui: 'Layout',
  gateway: 'Zap',
  skill: 'Sparkles',
  file: 'FileText',
}
