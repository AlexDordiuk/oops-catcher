import type {
  OopsConfig,
  SystemInfo,
  ConsoleError,
  UserReport,
  OopsReport,
  OopsResponse
} from './types'
import { getSystemInfo } from './utils/systemInfo'
import { ConsoleCapture } from './utils/consoleCapture'
import { ConsentManager } from './utils/consent'
import type { ConsentPreferences, ConsentState } from './utils/consent'

export class Oops {
  private config: Required<OopsConfig>
  private consoleCapture: ConsoleCapture | null = null
  private isBrowser: boolean
  public consent: ConsentManager

  constructor(config: OopsConfig) {
    this.isBrowser = typeof window !== 'undefined'

    this.config = {
      endpoint: config.endpoint,
      apiKey: config.apiKey || '',
      captureConsole: config.captureConsole ?? true,
      captureNetwork: config.captureNetwork ?? false,
      maxConsoleErrors: config.maxConsoleErrors || 20,
      userId: config.userId || '',
      userEmail: config.userEmail || '',
      metadata: config.metadata || {}
    }

    // Initialize consent manager
    this.consent = new ConsentManager()

    // Only start console capture in browser environment
    if (this.isBrowser && this.config.captureConsole) {
      this.consoleCapture = new ConsoleCapture(this.config.maxConsoleErrors)
      this.consoleCapture.start()
    }
  }

  /**
   * Initialize Oops with configuration
   */
  static init(config: OopsConfig): Oops {
    return new Oops(config)
  }

  /**
   * Get current system information (browser only)
   * Respects user consent preferences
   */
  getSystemInfo(): SystemInfo | null {
    if (!this.isBrowser) {
      return null
    }

    // Check if consent is granted
    if (!this.consent.hasConsent()) {
      throw new Error('User consent required. Call Oops.consent.grantConsent() first.')
    }

    return getSystemInfo(this.consent)
  }

  /**
   * Grant consent with optional preferences
   */
  grantConsent(preferences?: Partial<Omit<ConsentPreferences, 'userAgent' | 'platform' | 'screenResolution' | 'viewport' | 'online' | 'cookiesEnabled' | 'pixelRatio'>>): void {
    this.consent.grantConsent(preferences)
  }

  /**
   * Revoke consent
   */
  revokeConsent(): void {
    this.consent.revokeConsent()
  }

  /**
   * Check if user has granted consent
   */
  hasConsent(): boolean {
    return this.consent.hasConsent()
  }

  /**
   * Get current consent state
   */
  getConsentState(): ConsentState | null {
    return this.consent.getConsentState()
  }

  /**
   * Get captured console errors
   */
  getConsoleErrors(): ConsoleError[] {
    return this.consoleCapture?.getErrors() || []
  }

  /**
   * Clear captured console errors
   */
  clearConsoleErrors(): void {
    this.consoleCapture?.clearErrors()
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<OopsConfig>): void {
    this.config = {
      ...this.config,
      ...config
    }

    // Handle console capture changes
    if (config.captureConsole !== undefined) {
      if (config.captureConsole && !this.consoleCapture) {
        this.consoleCapture = new ConsoleCapture(this.config.maxConsoleErrors)
        this.consoleCapture.start()
      } else if (!config.captureConsole && this.consoleCapture) {
        this.consoleCapture.stop()
        this.consoleCapture = null
      }
    }
  }

  /**
   * Catch an error and generate a report
   * This is useful for programmatic error catching in try-catch blocks
   */
  catch(error: Error | string): OopsReport {
    const errorMessage = typeof error === 'string' ? error : error.message
    const errorStack = typeof error === 'string' ? undefined : error.stack

    // Add to console errors if capture is enabled
    if (this.consoleCapture) {
      this.consoleCapture['errors'].push({
        message: errorMessage,
        stack: errorStack,
        timestamp: new Date().toISOString(),
        type: 'error',
        url: this.isBrowser ? window.location.href : undefined
      })
    }

    return this.generateReport()
  }

  /**
   * Create a user report (for manual reporting via UI)
   */
  async report(userReport: UserReport): Promise<OopsResponse> {
    // Only include system info and console errors for bugs
    const isBugReport = userReport.category === 'bug' || userReport.severity !== undefined

    const report: OopsReport = {
      userReport,
      systemInfo: isBugReport ? this.getSystemInfo() : null,
      consoleErrors: isBugReport ? this.getConsoleErrors() : undefined,
      userId: this.config.userId,
      userEmail: this.config.userEmail,
      metadata: this.config.metadata,
      timestamp: new Date().toISOString()
    }

    return this.submit(report)
  }

  /**
   * Generate a full report without submitting
   */
  generateReport(userReport?: UserReport): OopsReport {
    // Only include system info and console errors for bugs
    const isBugReport = !userReport || userReport.category === 'bug' || userReport.severity !== undefined

    return {
      userReport,
      systemInfo: isBugReport ? this.getSystemInfo() : null,
      consoleErrors: isBugReport ? this.getConsoleErrors() : undefined,
      userId: this.config.userId,
      userEmail: this.config.userEmail,
      metadata: this.config.metadata,
      timestamp: new Date().toISOString()
    }
  }

  /**
   * Submit report to the configured endpoint
   */
  private async submit(report: OopsReport): Promise<OopsResponse> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }

      if (this.config.apiKey) {
        headers['Authorization'] = `Bearer ${this.config.apiKey}`
      }

      const response = await fetch(this.config.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(report)
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        success: true,
        ...data
      }
    } catch (error) {
      console.error('Failed to submit report:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.consoleCapture?.stop()
    this.consoleCapture = null
  }
}
