import { describe, it, expect, beforeEach, afterEach, mock } from 'bun:test'
import { Oops } from '../Oops'

describe('Oops', () => {
  let oops: Oops

  beforeEach(() => {
    oops = new Oops({
      endpoint: 'https://example.com/api/feedback',
      captureConsole: false // Disable for tests
    })
  })

  afterEach(() => {
    oops.destroy()
  })

  describe('constructor', () => {
    it('should create instance with required config', () => {
      expect(oops).toBeInstanceOf(Oops)
    })

    it('should use default values for optional config', () => {
      const instance = new Oops({
        endpoint: 'https://example.com/api/feedback'
      })
      expect(instance).toBeInstanceOf(Oops)
      instance.destroy()
    })
  })

  describe('init', () => {
    it('should create instance via static init method', () => {
      const instance = Oops.init({
        endpoint: 'https://example.com/api/feedback'
      })
      expect(instance).toBeInstanceOf(Oops)
      instance.destroy()
    })
  })

  describe('SSR compatibility', () => {
    it('should work in non-browser environment', () => {
      // Simulate SSR by temporarily removing window
      const originalWindow = global.window
      // @ts-ignore
      delete global.window

      const instance = new Oops({
        endpoint: 'https://example.com/api/feedback'
      })

      expect(instance.getSystemInfo()).toBeNull()
      expect(instance.getConsoleErrors()).toEqual([])

      instance.destroy()

      // Restore window
      // @ts-ignore
      global.window = originalWindow
    })
  })

  describe('updateConfig', () => {
    it('should update configuration', () => {
      oops.updateConfig({
        userId: 'user123',
        userEmail: 'user@example.com'
      })

      expect(oops).toBeInstanceOf(Oops)
    })
  })

  describe('generateReport', () => {
    it('should generate report without user input', () => {
      const report = oops.generateReport()

      expect(report.systemInfo).toBeDefined()
      expect(report.timestamp).toBeDefined()
    })

    it('should generate report with user input', () => {
      const report = oops.generateReport({
        message: 'Test error',
        description: 'Test description',
        category: 'bug'
      })

      expect(report.userReport).toEqual({
        message: 'Test error',
        description: 'Test description',
        category: 'bug'
      })
    })
  })

  describe('catch', () => {
    it('should catch Error object', () => {
      const error = new Error('Test error')
      const report = oops.catch(error)

      expect(report.consoleErrors).toBeDefined()
      expect(report.timestamp).toBeDefined()
    })

    it('should catch string error', () => {
      const report = oops.catch('String error message')

      expect(report.consoleErrors).toBeDefined()
      expect(report.timestamp).toBeDefined()
    })
  })

  describe('report', () => {
    it('should submit user report successfully', async () => {
      // Mock fetch
      global.fetch = mock(async () => {
        return new Response(JSON.stringify({ id: 'report-123' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }) as any

      const response = await oops.report({
        message: 'Button not working',
        description: 'When I click submit, nothing happens',
        category: 'bug'
      })

      expect(response.success).toBe(true)
      expect(response.id).toBe('report-123')
    })

    it('should handle submission errors', async () => {
      // Mock fetch to fail
      global.fetch = mock(async () => {
        return new Response('Internal Server Error', {
          status: 500
        })
      }) as any

      const response = await oops.report({
        message: 'Test report',
        category: 'bug'
      })

      expect(response.success).toBe(false)
      expect(response.message).toBeTruthy()
    })
  })

  describe('console errors', () => {
    it('should not capture errors when disabled', () => {
      const errors = oops.getConsoleErrors()
      expect(errors).toEqual([])
    })

    it('should clear console errors', () => {
      oops.clearConsoleErrors()
      const errors = oops.getConsoleErrors()
      expect(errors).toEqual([])
    })
  })

  describe('destroy', () => {
    it('should cleanup resources', () => {
      oops.destroy()
      // Should not throw
      expect(oops.getConsoleErrors()).toEqual([])
    })
  })
})
