export interface ConsentPreferences {
  // Required fields - always collected
  userAgent: true
  platform: true
  screenResolution: true
  viewport: true
  online: true
  cookiesEnabled: true
  pixelRatio: true

  // Optional fields - user can opt in/out
  language?: boolean
  timezone?: boolean
  memory?: boolean
  cores?: boolean
  touchSupport?: boolean
  colorDepth?: boolean
}

export interface ConsentState {
  granted: boolean
  timestamp: string
  preferences: ConsentPreferences
}

const CONSENT_STORAGE_KEY = 'oops-catcher-consent'

export class ConsentManager {
  private consentState: ConsentState | null = null
  private isBrowser: boolean

  constructor() {
    this.isBrowser = typeof window !== 'undefined'
    if (this.isBrowser) {
      this.loadConsent()
    }
  }

  /**
   * Load consent from localStorage
   */
  private loadConsent(): void {
    try {
      const stored = localStorage.getItem(CONSENT_STORAGE_KEY)
      if (stored) {
        this.consentState = JSON.parse(stored)
      }
    } catch (e) {
      console.warn('Failed to load consent preferences:', e)
    }
  }

  /**
   * Save consent to localStorage
   */
  private saveConsent(): void {
    if (!this.consentState) return

    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(this.consentState))
    } catch (e) {
      console.warn('Failed to save consent preferences:', e)
    }
  }

  /**
   * Grant consent with specific preferences
   */
  grantConsent(preferences: Partial<Omit<ConsentPreferences, 'userAgent' | 'platform' | 'screenResolution' | 'viewport' | 'online' | 'cookiesEnabled' | 'pixelRatio'>> = {}): void {
    this.consentState = {
      granted: true,
      timestamp: new Date().toISOString(),
      preferences: {
        // Required fields - always true
        userAgent: true,
        platform: true,
        screenResolution: true,
        viewport: true,
        online: true,
        cookiesEnabled: true,
        pixelRatio: true,
        // Optional fields - default to true unless explicitly set to false
        language: preferences.language ?? true,
        timezone: preferences.timezone ?? true,
        memory: preferences.memory ?? true,
        cores: preferences.cores ?? true,
        touchSupport: preferences.touchSupport ?? true,
        colorDepth: preferences.colorDepth ?? true
      }
    }

    this.saveConsent()
  }

  /**
   * Revoke consent
   */
  revokeConsent(): void {
    this.consentState = null
    if (this.isBrowser) {
      try {
        localStorage.removeItem(CONSENT_STORAGE_KEY)
      } catch (e) {
        console.warn('Failed to remove consent:', e)
      }
    }
  }

  /**
   * Update specific consent preferences
   */
  updatePreferences(preferences: Partial<Omit<ConsentPreferences, 'userAgent' | 'platform' | 'screenResolution' | 'viewport' | 'online' | 'cookiesEnabled' | 'pixelRatio'>>): void {
    if (!this.consentState) {
      throw new Error('Consent not granted. Call grantConsent() first.')
    }

    this.consentState.preferences = {
      ...this.consentState.preferences,
      ...preferences
    }

    this.saveConsent()
  }

  /**
   * Check if consent has been granted
   */
  hasConsent(): boolean {
    return this.consentState?.granted ?? false
  }

  /**
   * Get current consent state
   */
  getConsentState(): ConsentState | null {
    return this.consentState
  }

  /**
   * Get consent preferences
   */
  getPreferences(): ConsentPreferences | null {
    return this.consentState?.preferences ?? null
  }

  /**
   * Check if a specific field is allowed
   */
  isFieldAllowed(field: keyof ConsentPreferences): boolean {
    if (!this.hasConsent()) return false

    const preferences = this.consentState?.preferences
    if (!preferences) return false

    // Required fields are always allowed
    const requiredFields: (keyof ConsentPreferences)[] = [
      'userAgent',
      'platform',
      'screenResolution',
      'viewport',
      'online',
      'cookiesEnabled',
      'pixelRatio'
    ]

    if (requiredFields.includes(field)) return true

    // Optional fields - check preference
    return preferences[field] ?? false
  }

  /**
   * Reset consent (for testing/development)
   */
  reset(): void {
    this.revokeConsent()
  }
}
