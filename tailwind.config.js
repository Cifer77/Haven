/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        haven: {
          bg:        '#0f0f0f',
          surface:   '#141414',
          card:      '#1a1a1a',
          border:    '#2a2a2a',
          purple:    '#7c80d0',
          green:     '#5ca85c',
          teal:      '#3ab5a0',
          amber:     '#c48a30',
          red:       '#c07070',
          'red-bg':  '#1e1414',
          'red-border': '#3a1e1e',
          text:      '#e8e8e8',
          muted:     '#888888',
        }
      }
    }
  },
  plugins: [],
}
