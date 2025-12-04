export interface OopsConfig {
  endpoint: string
  apiKey?: string
  captureConsole?: boolean
  captureNetwork?: boolean
  maxConsoleErrors?: number
  userId?: string
  userEmail?: string
  metadata?: Record<string, any>
}

export interface SystemInfo {
  browser: string
  browserVersion: string
  os: string
  osVersion: string
  device: 'mobile' | 'tablet' | 'desktop'
  screenWidth: number
  screenHeight: number
  screenResolution: string
  viewport: {
    width: number
    height: number
  }
  userAgent: string
  url: string
  referrer: string
  timestamp: string
  // Required fields (always collected)
  platform: string
  online: boolean
  cookiesEnabled: boolean
  pixelRatio: number
  // Optional fields (based on user consent)
  language?: string
  timezone?: string
  memory?: string
  cores?: number
  touchSupport?: boolean
  colorDepth?: string
}

export interface ConsoleError {
  message: string
  stack?: string
  timestamp: string
  type: 'error' | 'warn' | 'info'
  url?: string
}

export interface UserReport {
  message: string
  description?: string
  category?: 'bug' | 'feedback' | 'question' | 'other'
  severity?: 'low' | 'medium' | 'high' | 'critical'
  screenshot?: string
  attachments?: Array<{
    name: string
    url: string
  }>
  // Custom fields - add any additional data you want
  custom?: Record<string, any>
}

export interface OopsReport {
  userReport?: UserReport
  systemInfo: SystemInfo | null
  consoleErrors?: ConsoleError[]
  userId?: string
  userEmail?: string
  metadata?: Record<string, any>
  timestamp: string
}

export interface OopsResponse {
  success: boolean
  message?: string
  id?: string
}
