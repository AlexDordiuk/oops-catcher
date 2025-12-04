# 🪰 Oops Catcher

> A lightweight feedback collector that captures console logs, user agent info, and user reports in one click.

Oops Catcher is a simple, framework-agnostic solution for catching errors and collecting user feedback. It automatically captures console errors and system information while respecting user privacy through consent management.

**[📺 View Live Demos](https://alexdordiuk.github.io/oops-catcher-examples/)** | **[📚 Examples Repository](https://github.com/AlexDordiuk/oops-catcher-examples)**

## ✨ Features

- 🎯 **Simple API** - Just `Oops.init()`, `Oops.catch()`, and `Oops.report()`
- 🔒 **Privacy-First** - Built-in consent management with GDPR compliance
- 📊 **Smart Data Collection** - System info only for bugs, not for feedback/questions
- 🎨 **Custom Fields** - Add any custom data to reports (payment IDs, user actions, etc.)
- ⚡ **Lightweight** - Zero dependencies, ~12KB gzipped
- 🎨 **TypeScript Support** - Full type safety out of the box
- 🌐 **SSR Compatible** - Works in both browser and server environments
- 🪝 **Framework Agnostic** - Works with React, Vue, Svelte, or vanilla JavaScript

## 🚀 Quick Start

```bash
# Install (coming soon to npm)
npm install oops-catcher
# or
bun add oops-catcher
```

```typescript
import Oops from 'oops-catcher'

// Initialization
Oops.init({
  endpoint: '/api/feedback',
  captureConsole: true // your own logic for console capture
})

// Usage
try {
  // your code
} catch (error) {
  Oops.catch(error) // Sounds very logical!
}

// Or for user reports via button click
button.onClick = () => Oops.report("User says the button doesn't work")
```

## 🎮 API Reference

### Initialization

```typescript
const oops = Oops.init({
  endpoint: '/api/feedback',
  captureConsole: true,
  maxConsoleErrors: 20
})
```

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
  severity: "high"
})

// Feedback - NO system info or console errors
await Oops.report({
  message: "Love the new design!",
  category: "feedback"
})

// Question - NO system info or console errors
await Oops.report({
  message: "How do I export my data?",
  category: "question"
})

// Custom fields - add any data you need
await Oops.report({
  message: "Payment failed",
  category: "bug",
  severity: "critical",
  custom: {
    paymentId: "pay_123456",
    amount: 99.99,
    currency: "USD",
    paymentMethod: "stripe",
    retryCount: 3
  }
})
```

### Consent Management

```typescript
// Grant consent (required for data collection)
Oops.consent.grantConsent()

// Customize what data to collect
Oops.consent.grantConsent({
  language: true,
  timezone: false,  // Don't collect timezone
  memory: false     // Don't collect device memory
})

// Check consent status
if (Oops.hasConsent()) {
  const systemInfo = Oops.getSystemInfo()
}

// Revoke consent
Oops.revokeConsent()
```

## 🎨 Custom Fields

You can add any custom key-value pairs to your reports for better context. All custom data goes into the `custom` object:

```typescript
// E-commerce example
Oops.report({
  message: "Checkout failed",
  category: "bug",
  custom: {
    orderId: "ORD-12345",
    cartValue: 249.99,
    itemCount: 3,
    couponCode: "SUMMER2024"
  }
})

// User action tracking
Oops.report({
  message: "Export feature not working",
  category: "bug",
  custom: {
    exportFormat: "pdf",
    recordCount: 1523,
    filterApplied: true,
    dateRange: "2024-01-01 to 2024-12-31"
  }
})

// Feature request with user context
Oops.report({
  message: "Need dark mode",
  category: "feedback",
  custom: {
    currentTheme: "light",
    requestedFeature: "dark-mode",
    userSegment: "power-user"
  }
})
```

### How it works

Custom fields are simple key-value pairs:

```typescript
{
  message: "Your message",
  category: "bug",
  custom: {
    key1: "value1",
    key2: "value2",
    // Any JSON-serializable values
    orderId: "ORD-123",
    amount: 99.99,
    isPremium: true,
    items: ["item1", "item2"]
  }
}
```

The entire `custom` object is included in the report and sent to your backend.

## 📦 What's Collected

### Always Captured (Required)
- User Agent
- Platform (OS)
- Screen Resolution
- Viewport Size
- Online Status
- Cookies Enabled
- Pixel Ratio

### Optional (User Can Opt-Out)
- Language
- Timezone
- Device Memory
- CPU Cores
- Touch Support
- Color Depth

### Console Errors
- Error message
- Stack trace
- Timestamp
- URL where error occurred

## 🔐 Privacy & GDPR Compliance

Oops Catcher is designed with privacy in mind:

- ✅ User consent required before collecting optional data
- ✅ Granular control over what data to collect
- ✅ Data stored in localStorage (user can clear anytime)
- ✅ No tracking or analytics
- ✅ Full transparency on what's collected

## 📚 Examples

Check out the interactive demos:

**[🎮 View All Demos →](examples/index.html)**

Or try individual demos:
- [Quick Start Demo](examples/vanilla-demo.html) - Simple implementation with custom fields
- [Privacy-First Demo](examples/vanilla-demo-with-consent.html) - Complete consent management

Simply open the HTML files in your browser - no build step required!

## 🛠️ Development

```bash
# Install dependencies
bun install

# Build core package
cd packages/core
bun run build

# Watch mode
bun run dev

# Run tests
bun test
```

## 🗺️ Roadmap

- [ ] Test on production app (Listingator)
- [ ] Network request capture
- [ ] Screenshot capture
- [ ] File attachments
- [ ] React hooks package
- [ ] Vue composables package
- [ ] Publish to npm
- [ ] Dashboard for viewing feedback

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ by [Oleksandr Dorduk](https://github.com/oleksandrdorduk)
