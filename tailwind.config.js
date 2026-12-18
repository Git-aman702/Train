const token = (name) => `rgb(var(--rp-${name}) / <alpha-value>)`;

const slate = {
  50: token("surface"),
  100: token("text-primary"),
  200: token("text-primary"),
  300: token("text-primary"),
  400: token("text-secondary"),
  500: token("text-secondary"),
  600: token("text-secondary"),
  700: token("border"),
  800: token("border"),
  850: token("surface-secondary"),
  900: token("surface"),
  950: token("bg")
};

const brand = {
  50: token("brand-subtle"),
  100: token("brand-subtle"),
  200: token("brand-hover"),
  300: token("brand-hover"),
  400: token("brand"),
  500: token("brand"),
  600: token("brand-hover"),
  700: token("brand-hover"),
  800: token("brand-subtle"),
  900: token("brand-subtle"),
  950: token("brand-subtle")
};

const semantic = (color, subtle) => ({
  50: token(color),
  100: token(color),
  200: token(color),
  300: token(color),
  400: token(color),
  500: token(color),
  600: token(color),
  700: token(color),
  800: token(subtle),
  900: token(subtle),
  950: token(subtle)
});

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        slate,
        brand,
        white: token("text-primary"),
        "brand-ink": token("brand-ink"),
        emerald: semantic("green", "green-subtle"),
        amber: semantic("amber", "amber-subtle"),
        rose: semantic("red", "red-subtle"),
        violet: semantic("violet", "violet-subtle"),
        rail: {
          950: token("bg"),
          900: token("surface"),
          850: token("surface-secondary"),
          800: token("border"),
          700: token("border-strong")
        }
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      fontSize: {
        "rp-display": ["1.75rem", { lineHeight: "2.125rem", letterSpacing: "-0.035em", fontWeight: "600" }],
        "rp-title": ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.025em", fontWeight: "600" }],
        "rp-section": ["1.125rem", { lineHeight: "1.625rem", fontWeight: "600" }],
        "rp-body": ["1rem", { lineHeight: "1.5rem" }],
        "rp-support": ["0.875rem", { lineHeight: "1.3125rem" }],
        "rp-caption": ["0.75rem", { lineHeight: "1rem", fontWeight: "500" }]
      },
      borderRadius: {
        "2xl": "1rem"
      }
    }
  },
  plugins: []
};
