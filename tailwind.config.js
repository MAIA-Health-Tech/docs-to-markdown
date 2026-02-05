import { heroui } from "@heroui/theme"
import typography from "@tailwindcss/typography"

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:
          "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b) / <alpha-value>)",
      },
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            color: theme("colors.gray.700"),
            maxWidth: "none",
            a: {
              color: theme("colors.blue.500"),
              textDecoration: "underline",
              "&:hover": {
                color: theme("colors.blue.700"),
              },
            },
            "h1, h2, h3, h4": {
              color:
                "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b))",
              fontWeight: "700",
            },
            code: {
              color: theme("colors.pink.500"),
              backgroundColor: theme("colors.gray.100"),
              padding: "0.125rem 0.25rem",
              borderRadius: "0.25rem",
              fontWeight: "500",
            },
            "code::before": {
              content: '""',
            },
            "code::after": {
              content: '""',
            },
            pre: {
              backgroundColor: theme("colors.gray.900"),
              color: theme("colors.gray.100"),
            },
            blockquote: {
              borderLeftColor:
                "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b))",
              borderLeftWidth: "4px",
              fontStyle: "italic",
            },
            strong: {
              color:
                "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b))",
              fontWeight: "700",
            },
          },
        },
        invert: {
          css: {
            color: theme("colors.gray.300"),
            a: {
              color: theme("colors.blue.400"),
              "&:hover": {
                color: theme("colors.blue.300"),
              },
            },
            "h1, h2, h3, h4": {
              color:
                "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b))",
            },
            code: {
              color: theme("colors.pink.400"),
              backgroundColor: theme("colors.gray.800"),
            },
            strong: {
              color:
                "rgb(var(--color-primary-r) var(--color-primary-g) var(--color-primary-b))",
            },
          },
        },
      }),
    },
    fontFamily: {
      sans: ['"Inter"', "sans-serif"],
      title: ['"Montagu Slab"', "serif"],
    },
  },
  darkMode: "class",
  plugins: [
    typography,
    heroui({
      themes: {
        light: {
          colors: {
            primary: {
              DEFAULT: "#AF8FFB",
              foreground: "#FFFFFF",
            },
            secondary: {
              DEFAULT: "#90D6DE",
              foreground: "#000000",
            },
          },
        },
        dark: {
          colors: {
            primary: {
              DEFAULT: "#AF8FFB",
              foreground: "#FFFFFF",
            },
            secondary: {
              DEFAULT: "#90D6DE",
              foreground: "#000000",
            },
          },
        },
      },
    }),
  ],
}
