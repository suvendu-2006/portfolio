import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  future: {
    // hover: variants only apply on devices that actually hover —
    // stops tap-triggered "sticky" hover states on touch screens
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        soft: "rgb(var(--soft) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        // Enable Tailwind v3 opacity modifiers on currentColor (e.g. border-current/15, bg-current/[0.04])
        current: (({ opacityValue }: { opacityValue?: string }) => {
          if (opacityValue === undefined) return "currentColor";
          const pct = Math.round(Number(opacityValue) * 1000) / 10;
          return Number.isFinite(pct)
            ? `color-mix(in srgb, currentColor ${pct}%, transparent)`
            : "currentColor";
        }) as unknown as string,
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        journal: ["var(--font-journal)", "var(--font-serif)", "Georgia", "serif"],
        hand: ["var(--font-hand)", "cursive"],
      },
      maxWidth: {
        content: "68rem",
      },
    },
  },
  plugins: [],
};

export default config;
