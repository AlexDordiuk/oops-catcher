import { describe, it, expect, beforeEach } from 'bun:test'
import { ConsentManager } from '../utils/consent'

describe('ConsentManager', () => {
  let consentManager: ConsentManager

  beforeEach(() => {
    // Clear localStorage before each test
    if (typeof localStorage !== 'undefined') {
      localStorage.clear()
    }
    consentManager = new ConsentManager()
  })

  it('should initialize without consent', () => {
    expect(consentManager.hasConsent()).toBe(false)
    expect(consentManager.getConsentState()).toBeNull()
  })

  it('should grant consent with default preferences', () => {
    consentManager.grantConsent()

    expect(consentManager.hasConsent()).toBe(true)

    const state = consentManager.getConsentState()
    expect(state).not.toBeNull()
    expect(state?.granted).toBe(true)
    expect(state?.preferences).toBeDefined()

    // Required fields should always be true
    expect(state?.preferences.userAgent).toBe(true)
    expect(state?.preferences.platform).toBe(true)
    expect(state?.preferences.screenResolution).toBe(true)
    expect(state?.preferences.viewport).toBe(true)
    expect(state?.preferences.online).toBe(true)
    expect(state?.preferences.cookiesEnabled).toBe(true)
    expect(state?.preferences.pixelRatio).toBe(true)

    // Optional fields should default to true
    expect(state?.preferences.language).toBe(true)
    expect(state?.preferences.timezone).toBe(true)
    expect(state?.preferences.memory).toBe(true)
    expect(state?.preferences.cores).toBe(true)
    expect(state?.preferences.touchSupport).toBe(true)
    expect(state?.preferences.colorDepth).toBe(true)
  })

  it('should grant consent with custom preferences', () => {
    consentManager.grantConsent({
      language: false,
      timezone: false,
      memory: true
    })

    const state = consentManager.getConsentState()

    // Custom preferences should be respected
    expect(state?.preferences.language).toBe(false)
    expect(state?.preferences.timezone).toBe(false)
    expect(state?.preferences.memory).toBe(true)

    // Unspecified optional fields should default to true
    expect(state?.preferences.cores).toBe(true)
    expect(state?.preferences.touchSupport).toBe(true)
  })

  it('should revoke consent', () => {
    consentManager.grantConsent()
    expect(consentManager.hasConsent()).toBe(true)

    consentManager.revokeConsent()
    expect(consentManager.hasConsent()).toBe(false)
    expect(consentManager.getConsentState()).toBeNull()
  })

  it('should check if required fields are always allowed', () => {
    consentManager.grantConsent({
      language: false,
      timezone: false
    })

    // Required fields should always be allowed
    expect(consentManager.isFieldAllowed('userAgent')).toBe(true)
    expect(consentManager.isFieldAllowed('platform')).toBe(true)
    expect(consentManager.isFieldAllowed('screenResolution')).toBe(true)
    expect(consentManager.isFieldAllowed('viewport')).toBe(true)
    expect(consentManager.isFieldAllowed('online')).toBe(true)
    expect(consentManager.isFieldAllowed('cookiesEnabled')).toBe(true)
    expect(consentManager.isFieldAllowed('pixelRatio')).toBe(true)

    // Optional fields should respect preferences
    expect(consentManager.isFieldAllowed('language')).toBe(false)
    expect(consentManager.isFieldAllowed('timezone')).toBe(false)
  })

  it('should return false for all fields when consent not granted', () => {
    expect(consentManager.isFieldAllowed('userAgent')).toBe(false)
    expect(consentManager.isFieldAllowed('language')).toBe(false)
  })

  it('should update preferences after consent granted', () => {
    consentManager.grantConsent({
      language: true,
      timezone: true
    })

    consentManager.updatePreferences({
      language: false
    })

    expect(consentManager.isFieldAllowed('language')).toBe(false)
    expect(consentManager.isFieldAllowed('timezone')).toBe(true)
  })

  it('should throw error when updating preferences without consent', () => {
    expect(() => {
      consentManager.updatePreferences({ language: false })
    }).toThrow('Consent not granted')
  })

  it('should persist consent to localStorage', () => {
    if (typeof localStorage === 'undefined') {
      // Skip test in non-browser environment
      return
    }

    consentManager.grantConsent({ language: false })

    // Create new instance and check if consent is loaded
    const newManager = new ConsentManager()
    expect(newManager.hasConsent()).toBe(true)
    expect(newManager.isFieldAllowed('language')).toBe(false)
  })

  it('should reset consent', () => {
    consentManager.grantConsent()
    expect(consentManager.hasConsent()).toBe(true)

    consentManager.reset()
    expect(consentManager.hasConsent()).toBe(false)
    expect(consentManager.getConsentState()).toBeNull()
  })
})
