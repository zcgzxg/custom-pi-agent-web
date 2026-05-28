import { FC, useState } from 'react'
import { useModelStore } from '@/stores/modelStore'
import { useModels } from '@/hooks/useModels'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib'
import { ChevronDown, Cpu, Check, Pin, Loader2 } from 'lucide-react'
import type { Model } from '@/stores/modelStore'

interface ModelSelectorProps {
  className?: string
  variant?: 'default' | 'compact'
}

// 模拟的常用/固定模型
const PINNED_MODEL_IDS = ['claude-3-5-sonnet', 'claude-3-opus', 'gpt-4o']

/**
 * 模型选择器组件
 * 显示当前选中的模型并允许切换
 */
export const ModelSelector: FC<ModelSelectorProps> = ({
  className,
  variant = 'default',
}) => {
  const { models, isLoading, isError } = useModels()
  const { selectedModelId, setSelectedModel } = useModelStore()
  const [open, setOpen] = useState(false)

  const selectedModel = models.find((m: Model) => m.id === selectedModelId)
  
  const frequentModels = models.filter((m: Model) => PINNED_MODEL_IDS.includes(m.id))
  const otherModels = models.filter((m: Model) => !PINNED_MODEL_IDS.includes(m.id))

  const handleSelect = (modelId: string) => {
    setSelectedModel(modelId)
    setOpen(false)
  }

  // 紧凑模式 - 仅在按钮内显示
  if (variant === 'compact') {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={cn('gap-1 text-xs', className)}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>加载中...</span>
          </>
        ) : (
          <>
            <Cpu className="h-3 w-3" />
            <span>{selectedModel?.name || '选择模型'}</span>
          </>
        )}
      </Button>
    )
  }

  // 错误状态
  if (isError) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={cn('gap-2 text-destructive', className)}
        disabled
      >
        <Cpu className="h-4 w-4" />
        <span>加载失败</span>
      </Button>
    )
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'gap-2 h-9 px-3',
            'hover:bg-accent',
            className
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Cpu className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="max-w-[150px] truncate">
            {isLoading ? '加载中...' : (selectedModel?.name || '选择模型')}
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="center" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          选择模型
        </DropdownMenuLabel>
        
        {isLoading ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            <Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" />
            加载可用模型...
          </div>
        ) : (
          <>
            {/* 常用模型 */}
            {frequentModels.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                  <Pin className="h-3 w-3" />
                  常用模型
                </DropdownMenuLabel>
                {frequentModels.map((model: Model) => (
                  <DropdownMenuItem
                    key={model.id}
                    onClick={() => handleSelect(model.id)}
                    className="cursor-pointer"
                  >
                    <div className="flex flex-1 items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-sm">{model.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {model.provider}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {model.contextLength && (
                          <Badge variant="secondary" className="text-[10px]">
                            {(model.contextLength / 1000).toFixed(0)}k
                          </Badge>
                        )}
                        {selectedModelId === model.id && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </>
            )}

            {/* 其他模型 */}
            {otherModels.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  全部模型
                </DropdownMenuLabel>
                {otherModels.map((model: Model) => (
                  <DropdownMenuItem
                    key={model.id}
                    onClick={() => handleSelect(model.id)}
                    className="cursor-pointer"
                  >
                    <div className="flex flex-1 items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-sm">{model.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {model.provider}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {model.contextLength && (
                          <Badge variant="secondary" className="text-[10px]">
                            {(model.contextLength / 1000).toFixed(0)}k
                          </Badge>
                        )}
                        {selectedModelId === model.id && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
