/* ==========================================================================
   tailwind-config.js : Tailwind theme settings
   Must be loaded AFTER the Tailwind CDN script and BEFORE the page renders,
   which is why index.html loads it right below the CDN <script>.
   It maps Tailwind colour names (accent, surface, canvas) to the CSS tokens
   defined in css/styles.css.
   ========================================================================== */

tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        canvas: 'rgb(var(--bg-rgb) / <alpha-value>)',
      }
    }
  }
};
