# Changelog

All notable changes to Oops Catcher will be documented in this file.

## [0.0.1] - 2024-12-02

### Added
- 🪰 Initial release as "Oops Catcher" (rebranded from FeedbackPulse)
- Simple API with `Oops.init()`, `Oops.catch()`, and `Oops.report()`
- Smart data collection - system info only for bugs, not for feedback/questions
- Custom fields support - add any data to reports
- Privacy-first consent management
- TypeScript support with full type safety
- SSR compatibility
- Zero dependencies (~12KB gzipped)

### API Changes
- `FeedbackPulse` → `Oops` class
- `submitBug()/submitFeature()` → `catch()` for errors, `report()` for user feedback
- `captureErrors` → `captureConsole` (more accurate naming)
- `FeedbackConfig` → `OopsConfig`
- `BugReport/FeatureRequest` → unified `UserReport` interface

### Smart Features
- System info and console errors only collected for bug reports
- Feature requests and feedback don't include technical data
- Custom fields via `custom` object - key-value pairs for any additional data
  ```typescript
  Oops.report({
    message: "Payment failed",
    category: "bug",
    custom: {
      // Key-value pairs
      orderId: "ORD-123",
      amount: 99.99,
      currency: "USD",
      retryCount: 3
    }
  })
  ```
