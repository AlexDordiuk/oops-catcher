# oops-catcher

A lightweight feedback collector that captures console logs, user agent info, and user reports in one click.

**[📺 View Live Demos](https://alexdordiuk.github.io/oops-catcher-examples/)** | **[📚 Examples Repository](https://github.com/AlexDordiuk/oops-catcher-examples)**

## Features

- 🎯 **Simple API** - Just `Oops.init()`, `Oops.catch()`, and `Oops.report()`
- 🔒 **Privacy-First** - Built-in consent management with GDPR compliance
- 📊 **Smart Data Collection** - System info only for bugs, not for feedback/questions
- 🎨 **Custom Fields** - Add any custom data to reports (payment IDs, user actions, etc.)
- ⚡ **Lightweight** - Zero dependencies, ~12KB gzipped
- 🎨 **TypeScript Support** - Full type safety out of the box
- 🌐 **SSR Compatible** - Works in both browser and server environments
- 🪝 **Framework Agnostic** - Works with React, Vue, Svelte, or vanilla JavaScript

## Installation

```bash
npm install oops-catcher
# or
bun add oops-catcher
```

## Basic Usage

```typescript
import Oops from 'oops-catcher'

// Initialization
Oops.init({
  endpoint: '/api/feedback',
  captureConsole: true
})

// Usage
try {
  // your code
} catch (error) {
  Oops.catch(error) // Sounds very logical!
}

// Or for user reports via button click
button.onClick = () => Oops.report({
  message: "User says the button doesn't work",
  category: 'bug',
  severity: 'high',
  custom: {
    orderId: 'ORD-123',
    paymentMethod: 'stripe'
  }
})
```

## API

### Initialization

```typescript
const oops = Oops.init({
  endpoint: '/api/feedback',
  captureConsole: true,
  maxConsoleErrors: 20
})
```

**Config options:**

- `endpoint` (required): API endpoint to submit feedback
- `apiKey` (optional): API key for authentication
- `captureConsole` (optional): Auto-capture console errors (default: `true`)
- `maxConsoleErrors` (optional): Max errors to keep (default: `20`)
- `userId` (optional): User ID to include in submissions
- `userEmail` (optional): User email to include in submissions
- `metadata` (optional): Additional metadata

### Methods

#### `Oops.catch(error)`

Catch an error programmatically in try-catch blocks. Automatically captures error details and adds to console log.

```typescript
try {
  riskyOperation()
} catch (error) {
  Oops.catch(error)
}
```

#### `Oops.report(userReport)`

Create a user report (typically triggered by UI button).

**Smart data collection**: System info and console errors are **only included for bug reports** (category: 'bug' or when severity is set). For feedback/questions, only the user's message is sent.

```typescript
// Bug report - includes system info + console errors
await Oops.report({
  message: "Submit button doesn't respond",
  description: "Clicked 5 times, nothing happened",
  category: "bug",
  severity: "high",
  custom: {
    orderId: "ORD-123",
    paymentMethod: "stripe"
  }
})

// Feedback - NO system info or console errors
await Oops.report({
  message: "Love the new design!",
  category: "feedback"
})
```

## TypeScript Types

```typescript
interface OopsConfig {
  endpoint: string
  apiKey?: string
  captureConsole?: boolean
  maxConsoleErrors?: number
  userId?: string
  userEmail?: string
  metadata?: Record<string, any>
}

interface UserReport {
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

interface SystemInfo {
  browser: string
  os: string
  device: 'mobile' | 'tablet' | 'desktop'
  screenResolution: string
  // ... and more
}
```

## License

MIT
