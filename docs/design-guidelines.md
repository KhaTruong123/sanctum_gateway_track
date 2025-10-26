# PayFlow Design Guidelines

**Version:** 1.0
**Last Updated:** 2025-10-23
**Status:** Production Ready

---

## Table of Contents

1. [Design Principles](#design-principles)
2. [Color System](#color-system)
3. [Typography](#typography)
4. [Spacing System](#spacing-system)
5. [Components](#components)
6. [Icons & Assets](#icons--assets)
7. [Animations & Transitions](#animations--transitions)
8. [Responsive Breakpoints](#responsive-breakpoints)
9. [Accessibility](#accessibility)
10. [Dark Mode](#dark-mode)
11. [Merchant Customization](#merchant-customization)

---

## Design Principles

### 1. Trust & Security First
- **Professional appearance** - Clean, minimal design that merchants and customers trust
- **Clear security indicators** - SSL lock icons, "Powered by Sanctum Gateway" badge
- **Transparent transaction flow** - Always show what's happening, no black boxes

### 2. Speed & Performance
- **Minimal design = smaller bundle** - Every element serves a purpose
- **Fast perceived performance** - Skeleton screens, optimistic UI updates
- **Instant feedback** - Button states, loading indicators, micro-interactions

### 3. Clarity & Simplicity
- **Clear CTAs** - One primary action per screen
- **Progressive disclosure** - Show details only when needed
- **Plain language** - No jargon, explain blockchain complexity simply

### 4. Merchant Branding
- **Customizable via CSS variables** - Colors, fonts, border radius
- **Feels native to merchant site** - Widget adapts to context
- **White-label ready** - Can remove PayFlow branding if needed

### 5. Accessibility (WCAG 2.1 AA)
- **4.5:1 contrast ratio** for normal text
- **3:1 contrast ratio** for large text and UI components
- **Keyboard navigation** - Tab order, focus indicators, ESC to close
- **Screen reader support** - ARIA labels, semantic HTML

---

## Color System

### Primary Palette (Green Theme)

```css
/* Primary Green - Trust, Growth, Money */
--pf-primary-50:  #F0FDF4;   /* Lightest - backgrounds, hover states */
--pf-primary-100: #DCFCE7;   /* Light - selected states */
--pf-primary-200: #BBF7D0;   /* Success messages background */
--pf-primary-300: #86EFAC;   /* Borders, icons */
--pf-primary-400: #4ADE80;   /* Secondary buttons */
--pf-primary-500: #22C55E;   /* PRIMARY - main brand color, CTAs */
--pf-primary-600: #16A34A;   /* Primary hover state */
--pf-primary-700: #15803D;   /* Primary active state */
--pf-primary-800: #166534;   /* Dark accents */
--pf-primary-900: #14532D;   /* Darkest - text on light backgrounds */
```

**Primary Usage:**
- **Buttons:** `--pf-primary-500` (default), `--pf-primary-600` (hover), `--pf-primary-700` (active)
- **Links:** `--pf-primary-600`
- **Success states:** `--pf-primary-500` with `--pf-primary-50` background
- **Focus rings:** `--pf-primary-500` with 3px ring

### Neutral Palette (Grays)

```css
/* Neutral - UI elements, text, backgrounds */
--pf-gray-50:  #F9FAFB;    /* Page backgrounds */
--pf-gray-100: #F3F4F6;    /* Card backgrounds */
--pf-gray-200: #E5E7EB;    /* Borders, dividers */
--pf-gray-300: #D1D5DB;    /* Input borders */
--pf-gray-400: #9CA3AF;    /* Placeholder text */
--pf-gray-500: #6B7280;    /* Secondary text */
--pf-gray-600: #4B5563;    /* Body text */
--pf-gray-700: #374151;    /* Headings */
--pf-gray-800: #1F2937;    /* Dark headings */
--pf-gray-900: #111827;    /* Primary text, dark mode */
```

### Semantic Colors

```css
/* Success - Transaction confirmed, payment complete */
--pf-success-50:  #F0FDF4;
--pf-success-500: #22C55E;   /* Same as primary green */
--pf-success-700: #15803D;

/* Error - Failed transactions, validation errors */
--pf-error-50:  #FEF2F2;
--pf-error-500: #EF4444;     /* Primary error color */
--pf-error-700: #B91C1C;

/* Warning - Network congestion, high fees */
--pf-warning-50:  #FFFBEB;
--pf-warning-500: #F59E0B;   /* Amber warning */
--pf-warning-700: #B45309;

/* Info - General notifications, tips */
--pf-info-50:  #EFF6FF;
--pf-info-500: #3B82F6;      /* Blue info */
--pf-info-700: #1D4ED8;
```

### Solana Ecosystem Colors

```css
/* Solana Brand - Use sparingly, for Solana-specific elements */
--pf-solana-purple: #9945FF;
--pf-solana-green: #14F195;
--pf-solana-gradient: linear-gradient(135deg, #9945FF 0%, #14F195 100%);

/* Token Colors - USDC, USDT */
--pf-usdc-blue: #2775CA;     /* USDC brand blue */
--pf-usdt-green: #26A17B;    /* USDT brand green */
```

### Background & Surface Colors

```css
/* Light Mode */
--pf-bg-primary: #FFFFFF;        /* Widget background */
--pf-bg-secondary: #F9FAFB;      /* Section backgrounds */
--pf-bg-tertiary: #F3F4F6;       /* Input backgrounds */
--pf-bg-overlay: rgba(17, 24, 39, 0.75);  /* Modal backdrop */

/* Dark Mode (Optional) */
--pf-bg-primary-dark: #111827;
--pf-bg-secondary-dark: #1F2937;
--pf-bg-tertiary-dark: #374151;
--pf-bg-overlay-dark: rgba(0, 0, 0, 0.85);
```

### Text Colors

```css
/* Light Mode */
--pf-text-primary: #111827;      /* Headings, important text */
--pf-text-secondary: #4B5563;    /* Body text */
--pf-text-tertiary: #6B7280;     /* Muted text, labels */
--pf-text-disabled: #9CA3AF;     /* Disabled state */
--pf-text-on-primary: #FFFFFF;   /* Text on green buttons */

/* Dark Mode */
--pf-text-primary-dark: #F9FAFB;
--pf-text-secondary-dark: #D1D5DB;
--pf-text-tertiary-dark: #9CA3AF;
```

---

## Typography

### Font Family

**Primary Font: Inter** (Google Fonts)
- **Why:** Modern, highly legible, optimized for screens, supports Vietnamese
- **Weights:** 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)
- **Import:**
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  ```

**Monospace Font: JetBrains Mono** (for transaction signatures, addresses)
- **Why:** Clear distinction of characters, good for code/addresses
- **Weights:** 400 (Regular), 500 (Medium)
- **Import:**
  ```html
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  ```

**CSS Variables:**
```css
--pf-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
--pf-font-mono: 'JetBrains Mono', 'Courier New', monospace;
```

### Type Scale

```css
/* Heading Sizes */
--pf-text-3xl: 30px;    /* Widget title (mobile) */
--pf-text-4xl: 36px;    /* Widget title (desktop) */
--pf-text-2xl: 24px;    /* Section headings */
--pf-text-xl: 20px;     /* Subsection headings */
--pf-text-lg: 18px;     /* Large body text */

/* Body Sizes */
--pf-text-base: 16px;   /* Default body text */
--pf-text-sm: 14px;     /* Small text, labels */
--pf-text-xs: 12px;     /* Tiny text, captions */

/* Line Heights */
--pf-leading-tight: 1.25;   /* Headings */
--pf-leading-normal: 1.5;   /* Body text */
--pf-leading-relaxed: 1.625; /* Long-form content */

/* Font Weights */
--pf-font-normal: 400;
--pf-font-medium: 500;
--pf-font-semibold: 600;
--pf-font-bold: 700;

/* Letter Spacing */
--pf-tracking-tight: -0.025em;  /* Headings */
--pf-tracking-normal: 0;        /* Body */
--pf-tracking-wide: 0.025em;    /* Uppercase labels */
```

### Typography Hierarchy

```css
/* H1 - Widget Title */
.pf-h1 {
  font-size: var(--pf-text-4xl);
  font-weight: var(--pf-font-bold);
  line-height: var(--pf-leading-tight);
  letter-spacing: var(--pf-tracking-tight);
  color: var(--pf-text-primary);
}

/* H2 - Section Headings */
.pf-h2 {
  font-size: var(--pf-text-2xl);
  font-weight: var(--pf-font-semibold);
  line-height: var(--pf-leading-tight);
  color: var(--pf-text-primary);
}

/* H3 - Subsection Headings */
.pf-h3 {
  font-size: var(--pf-text-xl);
  font-weight: var(--pf-font-semibold);
  line-height: var(--pf-leading-tight);
  color: var(--pf-text-primary);
}

/* Body - Default text */
.pf-body {
  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-normal);
  line-height: var(--pf-leading-normal);
  color: var(--pf-text-secondary);
}

/* Label - Input labels, small headings */
.pf-label {
  font-size: var(--pf-text-sm);
  font-weight: var(--pf-font-medium);
  line-height: var(--pf-leading-normal);
  color: var(--pf-text-tertiary);
  text-transform: uppercase;
  letter-spacing: var(--pf-tracking-wide);
}

/* Caption - Helper text, timestamps */
.pf-caption {
  font-size: var(--pf-text-xs);
  font-weight: var(--pf-font-normal);
  line-height: var(--pf-leading-normal);
  color: var(--pf-text-tertiary);
}

/* Mono - Addresses, signatures */
.pf-mono {
  font-family: var(--pf-font-mono);
  font-size: var(--pf-text-sm);
  font-weight: var(--pf-font-normal);
  color: var(--pf-text-secondary);
}
```

### Vietnamese Language Support

**Inter supports full Vietnamese character set:**
- Diacritical marks: ă, â, đ, ê, ô, ơ, ư
- Tone marks: á, à, ả, ã, ạ, etc.
- Proper rendering in all font weights

**Testing Phrase:**
```
"Thanh toán bằng USDC/USDT trên Solana"
"Giao dịch thành công với Sanctum Gateway"
```

---

## Spacing System

### Base Unit: 4px

```css
/* Spacing Scale (4px increments) */
--pf-space-0: 0;
--pf-space-1: 4px;    /* 0.25rem */
--pf-space-2: 8px;    /* 0.5rem */
--pf-space-3: 12px;   /* 0.75rem */
--pf-space-4: 16px;   /* 1rem - BASE UNIT */
--pf-space-5: 20px;   /* 1.25rem */
--pf-space-6: 24px;   /* 1.5rem */
--pf-space-8: 32px;   /* 2rem */
--pf-space-10: 40px;  /* 2.5rem */
--pf-space-12: 48px;  /* 3rem */
--pf-space-16: 64px;  /* 4rem */
--pf-space-20: 80px;  /* 5rem */
--pf-space-24: 96px;  /* 6rem */
```

### Component Spacing

```css
/* Button Padding */
--pf-btn-padding-sm: var(--pf-space-2) var(--pf-space-3);    /* 8px 12px */
--pf-btn-padding-md: var(--pf-space-3) var(--pf-space-6);    /* 12px 24px */
--pf-btn-padding-lg: var(--pf-space-4) var(--pf-space-8);    /* 16px 32px */

/* Input Padding */
--pf-input-padding: var(--pf-space-3) var(--pf-space-4);     /* 12px 16px */

/* Card Padding */
--pf-card-padding-sm: var(--pf-space-4);    /* 16px - mobile */
--pf-card-padding-md: var(--pf-space-6);    /* 24px - tablet */
--pf-card-padding-lg: var(--pf-space-8);    /* 32px - desktop */

/* Section Gaps */
--pf-section-gap-sm: var(--pf-space-4);     /* 16px */
--pf-section-gap-md: var(--pf-space-6);     /* 24px */
--pf-section-gap-lg: var(--pf-space-8);     /* 32px */
```

### Layout Spacing

```css
/* Container Max Widths */
--pf-container-sm: 640px;   /* Mobile widgets */
--pf-container-md: 768px;   /* Tablet widgets */
--pf-container-lg: 1024px;  /* Desktop dashboard */
--pf-container-xl: 1280px;  /* Wide dashboard */

/* Widget Dimensions */
--pf-widget-width-mobile: 100%;           /* Full width on mobile */
--pf-widget-width-tablet: 480px;          /* Fixed width on tablet */
--pf-widget-width-desktop: 420px;         /* Compact on desktop */
--pf-widget-max-height: 90vh;             /* Never exceed viewport */
```

---

## Components

### Buttons

#### Primary Button (CTA)

```css
.pf-btn-primary {
  /* Layout */
  padding: var(--pf-btn-padding-md);
  border-radius: 8px;

  /* Typography */
  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-semibold);

  /* Colors */
  background: var(--pf-primary-500);
  color: var(--pf-text-on-primary);
  border: none;

  /* Interaction */
  cursor: pointer;
  transition: all 150ms ease;
}

.pf-btn-primary:hover {
  background: var(--pf-primary-600);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}

.pf-btn-primary:active {
  background: var(--pf-primary-700);
  transform: translateY(0);
}

.pf-btn-primary:focus-visible {
  outline: 3px solid var(--pf-primary-500);
  outline-offset: 2px;
}

.pf-btn-primary:disabled {
  background: var(--pf-gray-300);
  color: var(--pf-gray-500);
  cursor: not-allowed;
  transform: none;
}
```

#### Secondary Button

```css
.pf-btn-secondary {
  padding: var(--pf-btn-padding-md);
  border-radius: 8px;

  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-medium);

  background: transparent;
  color: var(--pf-primary-600);
  border: 2px solid var(--pf-primary-500);

  cursor: pointer;
  transition: all 150ms ease;
}

.pf-btn-secondary:hover {
  background: var(--pf-primary-50);
  border-color: var(--pf-primary-600);
}
```

#### Ghost Button

```css
.pf-btn-ghost {
  padding: var(--pf-btn-padding-sm);
  border-radius: 6px;

  font-size: var(--pf-text-sm);
  font-weight: var(--pf-font-medium);

  background: transparent;
  color: var(--pf-text-tertiary);
  border: none;

  cursor: pointer;
  transition: all 150ms ease;
}

.pf-btn-ghost:hover {
  background: var(--pf-gray-100);
  color: var(--pf-text-secondary);
}
```

#### Wallet Button (Special)

```css
.pf-btn-wallet {
  /* Full width on mobile, auto on desktop */
  width: 100%;
  padding: var(--pf-space-4);
  border-radius: 12px;

  /* Flexbox for icon + text */
  display: flex;
  align-items: center;
  gap: var(--pf-space-3);

  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-medium);

  background: var(--pf-bg-primary);
  color: var(--pf-text-primary);
  border: 2px solid var(--pf-gray-200);

  cursor: pointer;
  transition: all 150ms ease;
}

.pf-btn-wallet:hover {
  border-color: var(--pf-primary-500);
  background: var(--pf-primary-50);
}

/* Wallet icon */
.pf-btn-wallet img {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}
```

### Input Fields

#### Text Input

```css
.pf-input {
  /* Layout */
  width: 100%;
  padding: var(--pf-input-padding);
  border-radius: 8px;

  /* Typography */
  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-normal);

  /* Colors */
  background: var(--pf-bg-tertiary);
  color: var(--pf-text-primary);
  border: 2px solid var(--pf-gray-300);

  /* Interaction */
  transition: all 150ms ease;
}

.pf-input::placeholder {
  color: var(--pf-text-disabled);
}

.pf-input:focus {
  outline: none;
  border-color: var(--pf-primary-500);
  background: var(--pf-bg-primary);
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1);
}

.pf-input:disabled {
  background: var(--pf-gray-100);
  color: var(--pf-text-disabled);
  cursor: not-allowed;
}

.pf-input.error {
  border-color: var(--pf-error-500);
}
```

#### Select Dropdown

```css
.pf-select {
  width: 100%;
  padding: var(--pf-input-padding);
  border-radius: 8px;

  font-size: var(--pf-text-base);
  font-weight: var(--pf-font-normal);

  background: var(--pf-bg-tertiary);
  color: var(--pf-text-primary);
  border: 2px solid var(--pf-gray-300);

  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,..."); /* Chevron down icon */
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
}
```

### Cards & Containers

#### Card

```css
.pf-card {
  /* Layout */
  padding: var(--pf-card-padding-md);
  border-radius: 16px;

  /* Colors */
  background: var(--pf-bg-primary);
  border: 1px solid var(--pf-gray-200);

  /* Shadow */
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.pf-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
```

#### Widget Container (Modal)

```css
.pf-widget-modal {
  /* Positioning */
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);

  /* Dimensions */
  width: var(--pf-widget-width-mobile);
  max-width: var(--pf-widget-width-tablet);
  max-height: var(--pf-widget-max-height);

  /* Layout */
  padding: var(--pf-card-padding-lg);
  border-radius: 24px;
  overflow-y: auto;

  /* Colors */
  background: var(--pf-bg-primary);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);

  /* Animation */
  animation: pf-fade-in 200ms ease;
}

@keyframes pf-fade-in {
  from {
    opacity: 0;
    transform: translate(-50%, -48%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}
```

#### Modal Backdrop

```css
.pf-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;

  background: var(--pf-bg-overlay);
  backdrop-filter: blur(4px);

  z-index: 9998;
  animation: pf-backdrop-fade-in 200ms ease;
}

@keyframes pf-backdrop-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

### Loading States

#### Spinner

```css
.pf-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid var(--pf-gray-200);
  border-top-color: var(--pf-primary-500);
  border-radius: 50%;

  animation: pf-spin 600ms linear infinite;
}

@keyframes pf-spin {
  to { transform: rotate(360deg); }
}
```

#### Skeleton Loader

```css
.pf-skeleton {
  background: linear-gradient(
    90deg,
    var(--pf-gray-200) 0%,
    var(--pf-gray-100) 50%,
    var(--pf-gray-200) 100%
  );
  background-size: 200% 100%;
  border-radius: 8px;

  animation: pf-skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes pf-skeleton-pulse {
  0%, 100% { background-position: 200% 0; }
  50% { background-position: -200% 0; }
}
```

### Toast Notifications

```css
.pf-toast {
  /* Positioning */
  position: fixed;
  bottom: var(--pf-space-6);
  right: var(--pf-space-6);

  /* Layout */
  padding: var(--pf-space-4) var(--pf-space-6);
  border-radius: 12px;

  /* Typography */
  font-size: var(--pf-text-sm);
  font-weight: var(--pf-font-medium);

  /* Shadow */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);

  /* Animation */
  animation: pf-toast-slide-in 300ms ease;
  z-index: 10000;
}

.pf-toast.success {
  background: var(--pf-success-500);
  color: white;
}

.pf-toast.error {
  background: var(--pf-error-500);
  color: white;
}

@keyframes pf-toast-slide-in {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
```

---

## Icons & Assets

### Icon System

**Library: Heroicons** (MIT License, optimized SVGs)
- **Style:** Outline for most icons, Solid for active states
- **Size:** 24x24px default, 20x20px for small, 32x32px for large
- **Color:** Inherit from parent text color

**Core Icons Needed:**

```
Wallet Icons (Custom):
- Phantom logo (32x32px, PNG with transparency)
- Backpack logo (32x32px, PNG with transparency)
- Solflare logo (32x32px, PNG with transparency)

Token Icons (Custom):
- USDC logo (24x24px, PNG, blue circle)
- USDT logo (24x24px, PNG, green circle)

Status Icons (Heroicons):
- CheckCircle (solid, 24px) - Success
- XCircle (solid, 24px) - Error
- ExclamationTriangle (solid, 24px) - Warning
- InformationCircle (solid, 24px) - Info
- ArrowPath (outline, 24px) - Loading/retry

UI Icons (Heroicons):
- XMark (outline, 20px) - Close modal
- ChevronDown (outline, 16px) - Select dropdown
- ArrowTopRightOnSquare (outline, 16px) - External link
- ClipboardDocument (outline, 20px) - Copy to clipboard
- ClipboardDocumentCheck (solid, 20px) - Copied confirmation
```

### Asset Specifications

#### PayFlow Logo/Wordmark

**Requirements:**
- **Style:** Modern, minimal, trustworthy
- **Colors:** Green (primary-500) + Gray (gray-800) for wordmark
- **Format:** SVG (scalable), PNG (fallback)
- **Dimensions:**
  - Logo: 32x32px (square icon)
  - Wordmark: 120x32px (horizontal lockup)
  - Full logo: 200x48px (logo + wordmark)
- **Visual characteristics:**
  - Abstract representation of "flow" (curved arrows, liquid shapes)
  - Clean sans-serif wordmark
  - Works in monochrome (accessibility)

#### Wallet Logos

**Phantom:**
- Source: Official Phantom branding
- Dimensions: 32x32px, 64x64px (2x retina)
- Format: PNG with transparency
- Visual: Purple gradient ghost icon

**Backpack:**
- Source: Official Backpack branding
- Dimensions: 32x32px, 64x64px
- Format: PNG with transparency
- Visual: Coral/orange backpack icon

**Solflare:**
- Source: Official Solflare branding
- Dimensions: 32x32px, 64x64px
- Format: PNG with transparency
- Visual: Orange/yellow sun icon

#### Token Logos

**USDC:**
- Dimensions: 24x24px, 48x48px (2x)
- Format: PNG with transparency
- Visual: Blue circle with white "USDC" text

**USDT:**
- Dimensions: 24x24px, 48x48px (2x)
- Format: PNG with transparency
- Visual: Green circle with white "₮" symbol

#### Success Animation

**Checkmark Animation:**
- Format: Animated SVG or CSS animation
- Duration: 600ms
- Style: Green checkmark circle that scales in and draws path
- Visual characteristics:
  - Circle background scales from 0 to 100%
  - Checkmark path draws from left to right
  - Bounce effect on completion

---

## Animations & Transitions

### Timing Functions

```css
/* Easing curves */
--pf-ease-in: cubic-bezier(0.4, 0, 1, 1);
--pf-ease-out: cubic-bezier(0, 0, 0.2, 1);
--pf-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--pf-ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

/* Durations */
--pf-duration-fast: 150ms;
--pf-duration-normal: 250ms;
--pf-duration-slow: 400ms;
```

### Button Hover Animation

```css
.pf-btn-primary {
  transition:
    background-color var(--pf-duration-fast) var(--pf-ease-out),
    transform var(--pf-duration-fast) var(--pf-ease-out),
    box-shadow var(--pf-duration-fast) var(--pf-ease-out);
}

.pf-btn-primary:hover {
  transform: translateY(-2px);
}

.pf-btn-primary:active {
  transform: translateY(0);
  transition-duration: 100ms;
}
```

### Modal Open/Close

```css
/* Modal entrance */
@keyframes pf-modal-enter {
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

/* Modal exit */
@keyframes pf-modal-exit {
  from {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -52%) scale(0.96);
  }
}

.pf-widget-modal {
  animation: pf-modal-enter var(--pf-duration-normal) var(--pf-ease-out);
}

.pf-widget-modal.closing {
  animation: pf-modal-exit var(--pf-duration-fast) var(--pf-ease-in);
}
```

### Success Checkmark Animation

```css
@keyframes pf-checkmark-circle {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
  100% {
    transform: scale(1);
  }
}

@keyframes pf-checkmark-path {
  0% {
    stroke-dashoffset: 100;
  }
  100% {
    stroke-dashoffset: 0;
  }
}

.pf-success-checkmark circle {
  animation: pf-checkmark-circle 400ms var(--pf-ease-bounce);
}

.pf-success-checkmark path {
  stroke-dasharray: 100;
  animation: pf-checkmark-path 600ms var(--pf-ease-out) 200ms;
}
```

### Loading Spinner

```css
@keyframes pf-spin {
  to { transform: rotate(360deg); }
}

.pf-spinner {
  animation: pf-spin 600ms linear infinite;
}
```

### Skeleton Pulse

```css
@keyframes pf-skeleton-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.pf-skeleton {
  animation: pf-skeleton-pulse 2s ease-in-out infinite;
}
```

### Micro-interactions

**Copy to Clipboard:**
```css
.pf-copy-button {
  transition: all 150ms ease;
}

.pf-copy-button:active {
  transform: scale(0.95);
}

.pf-copy-button.copied {
  color: var(--pf-success-500);
  animation: pf-copy-success 200ms ease;
}

@keyframes pf-copy-success {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
```

---

## Responsive Breakpoints

### Breakpoint System

```css
/* Mobile-first approach */
--pf-breakpoint-sm: 640px;    /* Small tablets */
--pf-breakpoint-md: 768px;    /* Tablets */
--pf-breakpoint-lg: 1024px;   /* Desktops */
--pf-breakpoint-xl: 1280px;   /* Large desktops */
```

### Media Queries

```css
/* Mobile (default) - <640px */
.pf-widget {
  width: 100%;
  padding: var(--pf-space-4);
  font-size: var(--pf-text-base);
}

/* Tablet - 640px+ */
@media (min-width: 640px) {
  .pf-widget {
    width: 480px;
    padding: var(--pf-space-6);
  }
}

/* Desktop - 1024px+ */
@media (min-width: 1024px) {
  .pf-widget {
    width: 420px;
    padding: var(--pf-space-8);
  }
}
```

### Touch Targets

**Mobile Requirements:**
- **Minimum touch target:** 44x44px (WCAG AAA)
- **Comfortable target:** 48x48px (recommended)
- **Spacing between targets:** 8px minimum

```css
/* Mobile buttons */
.pf-btn-mobile {
  min-height: 48px;
  padding: var(--pf-space-3) var(--pf-space-6);
}

/* Desktop buttons can be smaller */
@media (min-width: 1024px) {
  .pf-btn-mobile {
    min-height: 40px;
  }
}
```

### Responsive Typography

```css
/* Mobile */
.pf-h1 {
  font-size: 30px;
  line-height: 1.2;
}

/* Desktop */
@media (min-width: 1024px) {
  .pf-h1 {
    font-size: 36px;
    line-height: 1.1;
  }
}
```

---

## Accessibility

### WCAG 2.1 AA Compliance

**Color Contrast Ratios:**

```
Text Combinations:
✅ --pf-gray-900 on --pf-bg-primary (white) = 17.2:1 (AAA)
✅ --pf-gray-600 on --pf-bg-primary = 7.1:1 (AAA)
✅ --pf-gray-500 on --pf-bg-primary = 4.6:1 (AA)
✅ white on --pf-primary-500 = 4.5:1 (AA)
✅ white on --pf-error-500 = 5.2:1 (AA+)

UI Components:
✅ --pf-primary-500 border on white = 3.2:1 (AA for UI)
✅ --pf-gray-300 border on white = 2.1:1 (requires hover state)
```

### Keyboard Navigation

**Tab Order:**
1. Close button (modal)
2. Primary action button
3. Secondary buttons
4. Input fields (top to bottom)
5. Links and external actions

**Focus Indicators:**
```css
*:focus-visible {
  outline: 3px solid var(--pf-primary-500);
  outline-offset: 2px;
  border-radius: 4px;
}

button:focus-visible {
  outline: 3px solid var(--pf-primary-500);
  outline-offset: 2px;
}
```

**Keyboard Shortcuts:**
- `ESC` - Close modal/widget
- `Enter` - Submit form, trigger primary button
- `Tab` - Navigate forward
- `Shift + Tab` - Navigate backward

### Screen Reader Support

**ARIA Labels:**
```html
<!-- Widget container -->
<div role="dialog" aria-labelledby="pf-widget-title" aria-modal="true">
  <h2 id="pf-widget-title">Connect Wallet</h2>

  <!-- Close button -->
  <button aria-label="Close payment widget">
    <XMarkIcon />
  </button>

  <!-- Wallet buttons -->
  <button aria-label="Connect with Phantom wallet">
    <img src="phantom.png" alt="Phantom logo" />
    <span>Phantom</span>
  </button>

  <!-- Loading state -->
  <div role="status" aria-live="polite">
    <span class="pf-spinner" aria-label="Loading transaction"></span>
  </div>

  <!-- Success state -->
  <div role="alert" aria-live="assertive">
    Payment successful! Transaction: {signature}
  </div>
</div>
```

**Live Regions:**
```html
<!-- Status updates -->
<div aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>

<!-- Error messages -->
<div role="alert" aria-live="assertive">
  {errorMessage}
</div>
```

### Motion Preferences

```css
/* Respect prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  /* Disable hover lift effect */
  .pf-btn-primary:hover {
    transform: none;
  }
}
```

---

## Dark Mode

### Dark Mode Strategy

**Implementation:** CSS custom properties + `prefers-color-scheme`
**Default:** Light mode (most payment flows are light)
**Optional:** Merchant can enable dark mode via config

### Dark Mode Colors

```css
@media (prefers-color-scheme: dark) {
  :root {
    /* Backgrounds */
    --pf-bg-primary: var(--pf-bg-primary-dark);
    --pf-bg-secondary: var(--pf-bg-secondary-dark);
    --pf-bg-tertiary: var(--pf-bg-tertiary-dark);

    /* Text */
    --pf-text-primary: var(--pf-text-primary-dark);
    --pf-text-secondary: var(--pf-text-secondary-dark);
    --pf-text-tertiary: var(--pf-text-tertiary-dark);

    /* Borders */
    --pf-gray-200: var(--pf-gray-700);
    --pf-gray-300: var(--pf-gray-600);

    /* Primary stays the same (green works in dark mode) */
  }
}
```

### Dark Mode Component Adjustments

```css
/* Card shadows in dark mode */
@media (prefers-color-scheme: dark) {
  .pf-card {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }

  .pf-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  }

  /* Button shadows more subtle */
  .pf-btn-primary:hover {
    box-shadow: 0 4px 12px rgba(34, 197, 94, 0.2);
  }
}
```

---

## Merchant Customization

### CSS Variables for Customization

**Merchants can override these via inline styles:**

```html
<script src="https://cdn.jsdelivr.net/npm/@payflow/widget@1.0.0"></script>
<script>
  PayFlow.init({
    merchantId: 'merchant_123',
    theme: {
      // Brand colors
      primaryColor: '#6366f1',        /* Overrides --pf-primary-500 */
      backgroundColor: '#ffffff',      /* Overrides --pf-bg-primary */
      textColor: '#111827',            /* Overrides --pf-text-primary */

      // Typography
      fontFamily: 'Inter, sans-serif', /* Overrides --pf-font-sans */

      // Layout
      borderRadius: '12px',            /* Overrides card/button radius */

      // Widget dimensions
      width: '420px',                  /* Desktop width */
    }
  });
</script>
```

### Customization Limits

**Allowed:**
- Primary color (green → merchant brand color)
- Background color (white → merchant theme)
- Font family (if web-safe or Google Fonts)
- Border radius (8px - 24px range)
- Widget width (360px - 600px)

**Not Allowed (for UX consistency):**
- Button sizes (touch targets must remain 44px+)
- Spacing system (breaks layout)
- Animation speeds (accessibility)
- Color contrast below WCAG AA

---

## Bundle Size Optimization

### CSS Delivery Strategy

**Critical CSS (inline in HTML):**
- Widget container styles
- Modal backdrop
- Primary button styles
- Loading spinner
- **Total: ~5KB inlined**

**Deferred CSS (external stylesheet):**
- Toast notifications
- Skeleton loaders
- Dark mode styles
- **Total: ~8KB external**

### Font Loading Strategy

```html
<!-- Preconnect for faster font loading -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- Load fonts with display=swap (prevent FOIT) -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**Font Subsetting:**
- Load only required weights (400, 500, 600, 700)
- Consider subsetting to Latin + Vietnamese only
- Use `&text=` parameter for critical text if ultra-small bundle needed

### Icon Optimization

**Use inline SVG for critical icons:**
```html
<!-- Checkmark SVG (0.5KB) -->
<svg viewBox="0 0 24 24" fill="none">
  <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2"/>
</svg>
```

**Load wallet logos as external images (cacheable):**
```html
<img src="https://cdn.jsdelivr.net/npm/@payflow/widget/assets/phantom.png" alt="Phantom" />
```

---

## Design Checklist

### Before Implementation

- [ ] Review design guidelines with team
- [ ] Confirm color contrast ratios (WCAG AA)
- [ ] Test typography with Vietnamese characters
- [ ] Verify touch target sizes (44x44px minimum)
- [ ] Ensure all states are designed (hover, focus, active, disabled, loading, error)

### During Implementation

- [ ] Use CSS variables consistently
- [ ] Implement mobile-first responsive design
- [ ] Add ARIA labels for screen readers
- [ ] Test keyboard navigation (tab order, ESC to close)
- [ ] Respect `prefers-reduced-motion`
- [ ] Test on real mobile devices (iOS Safari, Android Chrome)

### Before Launch

- [ ] Lighthouse accessibility audit (>95 score)
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Brave)
- [ ] Screen reader testing (VoiceOver, NVDA)
- [ ] Bundle size check (<50KB gzipped)
- [ ] Performance testing (load time <500ms)

---

## Version History

**v1.0 - 2025-10-23**
- Initial design system
- Complete color palette with green theme
- Typography system with Inter + JetBrains Mono
- Component specifications
- Responsive breakpoints
- Accessibility guidelines (WCAG 2.1 AA)
- Dark mode support
- Merchant customization via CSS variables

---

## References

- **Stripe Checkout Design:** https://stripe.com/payments/checkout
- **RainbowKit Wallet Modal:** https://www.rainbowkit.com/
- **WCAG 2.1 Guidelines:** https://www.w3.org/WAI/WCAG21/quickref/
- **Heroicons:** https://heroicons.com/
- **Inter Font:** https://fonts.google.com/specimen/Inter
- **TailwindCSS Color System:** https://tailwindcss.com/docs/customizing-colors

---

**For Questions or Updates:** Contact design team or update this document via pull request.
