/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#10B981", // Rich Emerald Green
        secondary: "#047857", // Deep Forest Green
        accent: "#E2FFF1", // Very soft green cream mask
        background: "#000000", // Pure Black
        surface: "#111111", // Dark charcoal surface
        card: "#F5F0E8", // Warm Beige for cards
        border: "rgba(255, 255, 255, 0.08)", // Subtle light dividers on black
        textPrimary: "#F5F0E8", // Beige-tinted light text
        textSecondary: "#8A8A8A", // Muted grey on black
        success: "#10B981", 
        error: "#F43F5E", 
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-primary': '0 8px 30px rgba(16, 185, 129, 0.25)',
        'glow-secondary': '0 8px 30px rgba(4, 120, 87, 0.2)',
        'floating': '0 20px 50px rgba(0, 0, 0, 0.05)',
      },
      backgroundImage: {
        'gradient-premium': 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
      },
      borderRadius: {
        '3xl': '24px',
        '2xl': '16px',
        'full': '9999px',
      },
      backdropBlur: {
        xs: '2px',
        md: '12px',
        xl: '24px',
        '2xl': '40px',
      }
    },
  },
  plugins: [],
}
