/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  theme: {
    extend: {
      colors: {
        canvas:  '#131110',
        s1:      '#1C1917',
        s2:      '#252220',
        s3:      '#2F2B28',
        ink: {
          DEFAULT: '#EDE5D8',
          2:       '#A89880',
          3:       '#7A6A5A',
          muted:   '#4A3E34',
        },
        amber: {
          DEFAULT:  '#D08A3E',
          dim:      'rgba(208,138,62,0.12)',
          border:   'rgba(208,138,62,0.35)',
        },
        added: {
          DEFAULT: '#6B9E7A',
          bg:      'rgba(107,158,122,0.10)',
          border:  'rgba(107,158,122,0.20)',
        },
        removed: {
          DEFAULT: '#C05D48',
          bg:      'rgba(192,93,72,0.10)',
          border:  'rgba(192,93,72,0.20)',
        },
        line: {
          DEFAULT: 'rgba(237,229,216,0.07)',
          subtle:  'rgba(237,229,216,0.04)',
          strong:  'rgba(237,229,216,0.13)',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
      },
      keyframes: {
        pulse_amber: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(208,138,62,0.4)' },
          '50%':      { boxShadow: '0 0 0 6px rgba(208,138,62,0)' },
        },
        bounce_dot: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-5px)' },
        },
      },
      animation: {
        'pulse-amber': 'pulse_amber 1.6s ease-in-out infinite',
        'bounce-dot':  'bounce_dot 1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
