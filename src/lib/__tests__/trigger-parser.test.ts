import { describe, it, expect } from 'vitest'
import { parseTrigger, isCursorInTriggerRange } from '../trigger-parser'

describe('trigger-parser', () => {
  describe('parseTrigger', () => {
    it('should detect / trigger', () => {
      const result = parseTrigger('/help', 5)
      expect(result.active).toBe(true)
      expect(result.trigger).toBe('/')
      expect(result.filterText).toBe('help')
      expect(result.cursorRange).toEqual([0, 5])
    })

    it('should detect @ trigger', () => {
      const result = parseTrigger('@file', 5)
      expect(result.active).toBe(true)
      expect(result.trigger).toBe('@')
      expect(result.filterText).toBe('file')
    })

    it('should detect partial trigger text', () => {
      const result = parseTrigger('/mo', 3)
      expect(result.active).toBe(true)
      expect(result.filterText).toBe('mo')
    })

    it('should not detect trigger without / or @', () => {
      const result = parseTrigger('hello world', 11)
      expect(result.active).toBe(false)
    })

    it('should handle cursor in middle of trigger', () => {
      const result = parseTrigger('/model test', 6)
      expect(result.active).toBe(true)
      expect(result.filterText).toBe('model')
      expect(result.cursorRange).toEqual([0, 6])
    })

    it('should handle trigger at end of text', () => {
      const result = parseTrigger('hello /clear', 12)
      expect(result.active).toBe(true)
      expect(result.trigger).toBe('/')
      expect(result.filterText).toBe('clear')
    })

    it('should handle empty filter', () => {
      const result = parseTrigger('/', 1)
      expect(result.active).toBe(true)
      expect(result.filterText).toBe('')
    })

    it('should stop at whitespace', () => {
      const result = parseTrigger('text /cmd more', 9)
      expect(result.active).toBe(true)
      expect(result.filterText).toBe('cmd')
    })

    it('should return inactive for cursor before trigger', () => {
      const result = parseTrigger('/help', 1)
      expect(result.active).toBe(true)
      expect(result.filterText).toBe('')
    })

    it('should limit filter text length', () => {
      const longFilter = 'a'.repeat(100)
      const result = parseTrigger(`/${longFilter}`, 101, { maxFilterLength: 50 })
      expect(result.filterText.length).toBe(50)
    })
  })

  describe('isCursorInTriggerRange', () => {
    it('should return true when cursor in range', () => {
      const result = isCursorInTriggerRange('/help text', 5, [0, 5])
      expect(result).toBe(true)
    })

    it('should return false when cursor before range', () => {
      const result = isCursorInTriggerRange('/help text', 0, [1, 5])
      expect(result).toBe(false)
    })

    it('should return false when cursor after range', () => {
      const result = isCursorInTriggerRange('/help text', 10, [0, 5])
      expect(result).toBe(false)
    })

    it('should return false when text modified', () => {
      const result = isCursorInTriggerRange('modified text', 5, [0, 5])
      expect(result).toBe(false)
    })
  })
})
