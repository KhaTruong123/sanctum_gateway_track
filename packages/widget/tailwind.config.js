/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Green - PayFlow brand
        primary: {
          50: 'var(--pf-primary-50)',
          100: 'var(--pf-primary-100)',
          200: 'var(--pf-primary-200)',
          300: 'var(--pf-primary-300)',
          400: 'var(--pf-primary-400)',
          500: 'var(--pf-primary-500)',
          600: 'var(--pf-primary-600)',
          700: 'var(--pf-primary-700)',
          800: 'var(--pf-primary-800)',
          900: 'var(--pf-primary-900)',
        },
        // Neutral Grays
        gray: {
          50: 'var(--pf-gray-50)',
          100: 'var(--pf-gray-100)',
          200: 'var(--pf-gray-200)',
          300: 'var(--pf-gray-300)',
          400: 'var(--pf-gray-400)',
          500: 'var(--pf-gray-500)',
          600: 'var(--pf-gray-600)',
          700: 'var(--pf-gray-700)',
          800: 'var(--pf-gray-800)',
          900: 'var(--pf-gray-900)',
        },
        // Semantic Colors
        success: {
          50: 'var(--pf-success-50)',
          500: 'var(--pf-success-500)',
          700: 'var(--pf-success-700)',
        },
        error: {
          50: 'var(--pf-error-50)',
          500: 'var(--pf-error-500)',
          700: 'var(--pf-error-700)',
        },
        warning: {
          50: 'var(--pf-warning-50)',
          500: 'var(--pf-warning-500)',
          700: 'var(--pf-warning-700)',
        },
        info: {
          50: 'var(--pf-info-50)',
          500: 'var(--pf-info-500)',
          700: 'var(--pf-info-700)',
        },
      },
      fontFamily: {
        sans: ['var(--pf-font-sans)', 'Inter', 'sans-serif'],
        mono: ['var(--pf-font-mono)', 'JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '3xl': 'var(--pf-text-3xl)',
        '4xl': 'var(--pf-text-4xl)',
        '2xl': 'var(--pf-text-2xl)',
        xl: 'var(--pf-text-xl)',
        lg: 'var(--pf-text-lg)',
        base: 'var(--pf-text-base)',
        sm: 'var(--pf-text-sm)',
        xs: 'var(--pf-text-xs)',
      },
      spacing: {
        1: 'var(--pf-space-1)',
        2: 'var(--pf-space-2)',
        3: 'var(--pf-space-3)',
        4: 'var(--pf-space-4)',
        5: 'var(--pf-space-5)',
        6: 'var(--pf-space-6)',
        8: 'var(--pf-space-8)',
        10: 'var(--pf-space-10)',
        12: 'var(--pf-space-12)',
        16: 'var(--pf-space-16)',
        20: 'var(--pf-space-20)',
        24: 'var(--pf-space-24)',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      transitionDuration: {
        fast: 'var(--pf-duration-fast)',
        DEFAULT: 'var(--pf-duration-normal)',
        slow: 'var(--pf-duration-slow)',
      },
      animation: {
        'spin': 'pf-spin 600ms linear infinite',
        'fade-in': 'pf-fade-in 200ms ease',
        'modal-enter': 'pf-modal-enter 250ms ease-out',
        'checkmark-circle': 'pf-checkmark-circle 400ms cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'checkmark-path': 'pf-checkmark-path 600ms ease-out 200ms',
      },
      keyframes: {
        'pf-spin': {
          'to': { transform: 'rotate(360deg)' },
        },
        'pf-fade-in': {
          'from': { opacity: '0', transform: 'translate(-50%, -48%)' },
          'to': { opacity: '1', transform: 'translate(-50%, -50%)' },
        },
        'pf-modal-enter': {
          'from': { opacity: '0', transform: 'translate(-50%, -48%) scale(0.96)' },
          'to': { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' },
        },
        'pf-checkmark-circle': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '50%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
        'pf-checkmark-path': {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      maxWidth: {
        'widget-mobile': '100%',
        'widget-tablet': '480px',
        'widget-desktop': '420px',
      },
    },
  },
  plugins: [],
  // Prefix all classes to avoid conflicts
  prefix: 'pf-',
};
