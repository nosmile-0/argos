/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 900: "#070b14", 800: "#0c1426", 700: "#0f1729", 600: "#1b2742" },
        argos: { cyan: "#7afcff", violet: "#b482ff", amber: "#ffd28a" }
      },
      fontFamily: {
        mono: ["ui-monospace", "JetBrains Mono", "SFMono-Regular", "Menlo", "monospace"],
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      animation: {
        pulseSoft: "pulseSoft 3s ease-in-out infinite",
        scan: "scan 2.4s linear infinite"
      },
      keyframes: {
        pulseSoft: { "0%, 100%": { opacity: "0.6" }, "50%": { opacity: "1" } },
        scan: { "0%": { transform: "translateY(-100%)" }, "100%": { transform: "translateY(100%)" } }
      }
    }
  },
  plugins: []
};
