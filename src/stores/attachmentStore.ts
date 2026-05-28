import { create } from 'zustand'
import type { AttachmentDraft, AttachmentStatus } from '@/shared/types/attachments'
import {
  validateAttachmentFile,
  generatePreviewUrl,
} from '@/lib/attachments'

interface AttachmentState {
  /** 当前所有附件草稿 */
  attachments: AttachmentDraft[]
  /** 添加文件（自动验证、生成预览） */
  addAttachment: (file: File) => void
  /** 移除指定附件 */
  removeAttachment: (id: string) => void
  /** 更新状态（进度、错误信息等） */
  updateStatus: (
    id: string,
    status: AttachmentStatus,
    progress?: number,
    error?: string | null,
  ) => void
  /** 清空所有附件 */
  clearAll: () => void
  /** 获取所有就绪附件（用于发送） */
  getReadyAttachments: () => AttachmentDraft[]
  /** 是否有正在上传的附件 */
  hasUploading: () => boolean
}

export const useAttachmentStore = create<AttachmentState>()((set, get) => ({
  attachments: [],

  addAttachment: async (file: File) => {
    // 验证
    const validation = validateAttachmentFile(file)
    if (!validation.valid) {
      // 添加一个 failed 状态的草稿，显示错误
      const failedDraft: AttachmentDraft = {
        id: crypto.randomUUID(),
        file,
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        previewUrl: null,
        status: 'failed',
        progress: 0,
        error: validation.error || '验证失败',
      }
      set((state) => ({ attachments: [...state.attachments, failedDraft] }))
      return
    }

    // 创建 draft 状态附件
    const draft: AttachmentDraft = {
      id: crypto.randomUUID(),
      file,
      filename: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      previewUrl: null,
      status: 'draft',
      progress: 0,
      error: null,
    }

    // 生成预览（图片）
    const previewUrl = await generatePreviewUrl(file)

    // 更新到 store
    set((state) => ({
      attachments: [
        ...state.attachments,
        { ...draft, previewUrl },
      ],
    }))
  },

  removeAttachment: (id: string) => {
    // 释放 object URL（如果存在）
    const { attachments } = get()
    const attachment = attachments.find((a) => a.id === id)
    if (attachment?.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(attachment.previewUrl)
    }

    set((state) => ({
      attachments: state.attachments.filter((a) => a.id !== id),
    }))
  },

  updateStatus: (id: string, status: AttachmentStatus, progress = 0, error: string | null = null) => {
    set((state) => ({
      attachments: state.attachments.map((a) =>
        a.id === id ? { ...a, status, progress, error } : a,
      ),
    }))
  },

  clearAll: () => {
    // 释放所有 object URL
    const { attachments } = get()
    for (const a of attachments) {
      if (a.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(a.previewUrl)
      }
    }
    set({ attachments: [] })
  },

  getReadyAttachments: () => {
    return get().attachments.filter((a) => a.status === 'ready')
  },

  hasUploading: () => {
    return get().attachments.some((a) => a.status === 'uploading')
  },
}))
