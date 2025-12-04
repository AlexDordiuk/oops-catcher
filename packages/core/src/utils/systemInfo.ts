import type { SystemInfo } from '../types'
import type { ConsentManager } from './consent'

export function getSystemInfo(consentManager?: ConsentManager): SystemInfo {
  // SSR-safe: only works in browser
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    throw new Error('getSystemInfo() can only be called in browser environment')
  }

  const ua = navigator.userAgent
  const now = new Date().toISOString()

  // Detect if it's Apple Silicon (M1/M2/M3)
  const isAppleSilicon = ua.includes('Mac') && navigator.maxTouchPoints > 0

  // Get more accurate platform info
  let platformInfo: string = navigator.platform
  if ((navigator as any).userAgentData?.platform) {
    platformInfo = (navigator as any).userAgentData.platform
  } else if (isAppleSilicon) {
    platformInfo = 'macOS (Apple Silicon)'
  }

  // Build system info respecting consent
  const systemInfo: SystemInfo = {
    browser: getBrowserName(ua),
    browserVersion: getBrowserVersion(ua),
    os: getOS(ua),
    osVersion: getOSVersion(ua),
    device: getDeviceType(ua),
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    userAgent: ua,
    url: window.location.href,
    referrer: document.referrer,
    timestamp: now,
    // Required fields (always included)
    platform: platformInfo,
    online: navigator.onLine,
    cookiesEnabled: navigator.cookieEnabled,
    pixelRatio: window.devicePixelRatio
  }

  // Add optional fields based on consent
  if (!consentManager || consentManager.isFieldAllowed('language')) {
    systemInfo.language = navigator.language
  }

  if (!consentManager || consentManager.isFieldAllowed('timezone')) {
    systemInfo.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  }

  if (!consentManager || consentManager.isFieldAllowed('memory')) {
    const memory = (navigator as any).deviceMemory
    if (memory) {
      systemInfo.memory = `${memory} GB`
    }
  }

  if (!consentManager || consentManager.isFieldAllowed('cores')) {
    systemInfo.cores = navigator.hardwareConcurrency
  }

  if (!consentManager || consentManager.isFieldAllowed('touchSupport')) {
    systemInfo.touchSupport = navigator.maxTouchPoints > 0
  }

  if (!consentManager || consentManager.isFieldAllowed('colorDepth')) {
    systemInfo.colorDepth = `${window.screen.colorDepth}-bit`
  }

  return systemInfo
}

function getBrowserName(ua: string): string {
  if (ua.includes('Firefox')) return 'Firefox'
  if (ua.includes('SamsungBrowser')) return 'Samsung Internet'
  if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera'
  if (ua.includes('Trident')) return 'Internet Explorer'
  if (ua.includes('Edge')) return 'Edge (Legacy)'
  if (ua.includes('Edg')) return 'Edge'
  if (ua.includes('Chrome')) return 'Chrome'
  if (ua.includes('Safari')) return 'Safari'
  return 'Unknown'
}

function getBrowserVersion(ua: string): string {
  const match = ua.match(/(Firefox|Chrome|Safari|Opera|Edg|OPR)\/(\d+\.\d+)/)
  return match ? match[2] : 'Unknown'
}

function getOS(ua: string): string {
  if (ua.includes('Windows')) return 'Windows'
  if (ua.includes('Mac OS')) return 'macOS'
  if (ua.includes('Linux')) return 'Linux'
  if (ua.includes('Android')) return 'Android'
  if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) return 'iOS'
  return 'Unknown'
}

function getOSVersion(ua: string): string {
  if (ua.includes('Windows NT 10.0')) return '10/11'
  if (ua.includes('Windows NT 6.3')) return '8.1'
  if (ua.includes('Windows NT 6.2')) return '8'
  if (ua.includes('Windows NT 6.1')) return '7'
  if (ua.includes('Mac OS X')) {
    const match = ua.match(/Mac OS X (\d+[._]\d+[._]\d+)/)
    return match ? match[1].replace(/_/g, '.') : 'Unknown'
  }
  if (ua.includes('Android')) {
    const match = ua.match(/Android (\d+\.\d+)/)
    return match ? match[1] : 'Unknown'
  }
  return 'Unknown'
}

function getDeviceType(ua: string): 'mobile' | 'tablet' | 'desktop' {
  const mobile = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
  const tablet = /iPad|Android(?!.*Mobile)/i.test(ua)

  if (tablet) return 'tablet'
  if (mobile) return 'mobile'
  return 'desktop'
}
