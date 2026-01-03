import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Apple.com design palette
        background: '#FFFFFF',
        backgroundSection: '#F5F5F7',
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        textPrimary: '#1D1D1F',
        textSecondary: '#86868B',
        textTertiary: '#6E6E73',
        accent: '#0066CC',
        accentHover: '#0052A3',
        border: '#D2D2D7',
        borderLight: '#E8E8ED',
        activeGlow: '#0066CC',
        activeWordHighlight: '#E8F2FF',
      },
      fontFamily: {
        sans: ['SF Pro', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif'],
        display: ['SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['56px', { lineHeight: '1.07', letterSpacing: '-0.005em' }],
        'headline': ['28px', { lineHeight: '1.14', letterSpacing: '0.007em' }],
        'title': ['22px', { lineHeight: '1.27', letterSpacing: '0.011em' }],
        'body': ['17px', { lineHeight: '1.47', letterSpacing: '-0.022em' }],
        'caption': ['12px', { lineHeight: '1.33', letterSpacing: '0em' }],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'medium': '0 4px 16px rgba(0, 0, 0, 0.1)',
        'large': '0 8px 32px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        'apple': '12px',
        'apple-lg': '16px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
}
export default config
