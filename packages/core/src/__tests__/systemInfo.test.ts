import { describe, it, expect, beforeEach } from 'bun:test'
import { getSystemInfo } from '../utils/systemInfo'

describe('getSystemInfo', () => {
  it('should return system information object', () => {
    const info = getSystemInfo()

    expect(info).toHaveProperty('browser')
    expect(info).toHaveProperty('browserVersion')
    expect(info).toHaveProperty('os')
    expect(info).toHaveProperty('osVersion')
    expect(info).toHaveProperty('device')
    expect(info).toHaveProperty('screenWidth')
    expect(info).toHaveProperty('screenHeight')
    expect(info).toHaveProperty('screenResolution')
    expect(info).toHaveProperty('viewport')
    expect(info).toHaveProperty('userAgent')
    expect(info).toHaveProperty('language')
    expect(info).toHaveProperty('timezone')
    expect(info).toHaveProperty('url')
    expect(info).toHaveProperty('timestamp')
  })

  it('should detect device type', () => {
    const info = getSystemInfo()
    expect(['mobile', 'tablet', 'desktop']).toContain(info.device)
  })

  it('should have valid screen dimensions', () => {
    const info = getSystemInfo()
    expect(info.screenWidth).toBeGreaterThan(0)
    expect(info.screenHeight).toBeGreaterThan(0)
    expect(info.viewport.width).toBeGreaterThan(0)
    expect(info.viewport.height).toBeGreaterThan(0)
  })

  it('should have valid timestamp', () => {
    const info = getSystemInfo()
    const timestamp = new Date(info.timestamp)
    expect(timestamp).toBeInstanceOf(Date)
    expect(timestamp.getTime()).toBeGreaterThan(0)
  })

  it('should detect browser', () => {
    const info = getSystemInfo()
    expect(info.browser).toBeTruthy()
    expect(info.browser).not.toBe('Unknown')
  })

  it('should detect OS', () => {
    const info = getSystemInfo()
    expect(info.os).toBeTruthy()
  })
})
