/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        "bg-soft": "var(--bg-soft)",
        panel: "var(--panel)",
        "panel-2": "var(--panel-2)",
        line: "var(--line)",
        "line-soft": "var(--line-soft)",
        text: "var(--text)",
        muted: "var(--muted)",
        up: "var(--up)",
        down: "var(--down)",
        accent: "var(--accent)",
        "accent-2": "var(--accent-2)",
        warn: "var(--warn)",
      },
    },
  },
  plugins: [],
};
