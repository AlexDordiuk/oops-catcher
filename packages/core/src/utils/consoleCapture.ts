import type { ConsoleError } from '../types'

export class ConsoleCapture {
  private errors: ConsoleError[] = []
  private maxErrors: number
  private originalConsoleError: typeof console.error
  private originalConsoleWarn: typeof console.warn
  private isCapturing = false

  constructor(maxErrors = 20) {
    this.maxErrors = maxErrors
    this.originalConsoleError = console.error
    this.originalConsoleWarn = console.warn
  }

  start(): void {
    if (this.isCapturing) return
    if (typeof window === 'undefined') return // SSR-safe

    this.isCapturing = true

    // Override console.error
    console.error = (...args: any[]) => {
      this.capture('error', args)
      this.originalConsoleError.apply(console, args)
    }

    // Override console.warn
    console.warn = (...args: any[]) => {
      this.capture('warn', args)
      this.originalConsoleWarn.apply(console, args)
    }

    // Listen for unhandled errors
    window.addEventListener('error', this.handleError)
    window.addEventListener('unhandledrejection', this.handleRejection)
  }

  stop(): void {
    if (!this.isCapturing) return
    if (typeof window === 'undefined') return // SSR-safe

    this.isCapturing = false

    // Restore original console methods
    console.error = this.originalConsoleError
    console.warn = this.originalConsoleWarn

    // Remove event listeners
    window.removeEventListener('error', this.handleError)
    window.removeEventListener('unhandledrejection', this.handleRejection)
  }

  private capture(type: 'error' | 'warn' | 'info', args: any[]): void {
    const message = args.map(arg => {
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg)
        } catch {
          return String(arg)
        }
      }
      return String(arg)
    }).join(' ')

    const error: ConsoleError = {
      message,
      timestamp: new Date().toISOString(),
      type,
      url: window.location.href
    }

    // Extract stack trace if available
    if (args[0] instanceof Error) {
      error.stack = args[0].stack
    }

    this.errors.push(error)

    // Keep only last N errors
    if (this.errors.length > this.maxErrors) {
      this.errors.shift()
    }
  }

  private handleError = (event: ErrorEvent): void => {
    this.capture('error', [event.error || event.message])
  }

  private handleRejection = (event: PromiseRejectionEvent): void => {
    this.capture('error', [event.reason])
  }

  getErrors(): ConsoleError[] {
    return [...this.errors]
  }

  clearErrors(): void {
    this.errors = []
  }
}
