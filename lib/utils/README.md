# Browser Utilities

This directory contains utility functions for optimized web browsing within the app.

## browser.ts

Contains optimized WebBrowser configurations to fix keyboard overlay issues and provide better user experience for in-app browsing.

### Functions

#### `getBrowserOptions(customOptions?)`
Returns optimized WebBrowser configuration with:
- Full screen presentation for better keyboard handling
- Platform-specific optimizations for iOS and Android
- Consistent theming with app colors
- Privacy settings (don't show in recent apps)

#### `openBrowserWithKeyboardFix(url, customOptions?)`
Opens a URL with optimized browser settings. This is the base function used by specialized browser openers.

#### `openFormBrowser(url, customOptions?)`
Specialized browser opener for form-heavy pages (signup, settings, etc.). Uses additional optimizations for pages with input fields:
- Forces full screen presentation
- Disables features that might interfere with form input
- Optimized for keyboard handling

**Use for:**
- Signup pages
- Settings pages with forms
- Account management pages
- Any page with input fields

#### `openContentBrowser(url, customOptions?)`
Specialized browser opener for read-only content (privacy policy, terms, etc.). Uses optimizations for content consumption:
- Can use page sheet on iOS for better UX
- Enables reader mode for better content reading
- Optimized for content consumption

**Use for:**
- Privacy policies
- Terms of service
- Help documentation
- Other read-only content

### Usage Examples

```typescript
import { openFormBrowser, openContentBrowser } from '@/lib/utils/browser';

// For pages with forms/input fields
await openFormBrowser('https://example.com/signup');

// For read-only content
await openContentBrowser('https://example.com/privacy-policy');
```

### Problem Solved

This utility fixes the keyboard overlay issue that occurs when using `expo-web-browser` with web pages containing input fields. The keyboard positioning and viewport adjustment doesn't work properly within the default modal context, causing the keyboard to overlay input fields and making them hard to see or interact with.

### Key Improvements

- **Better keyboard positioning** with full-screen presentation
- **Improved viewport handling** for input fields
- **Consistent user experience** across all browser instances
- **Platform-specific optimizations** for iOS and Android
- **Theme consistency** with app colors
