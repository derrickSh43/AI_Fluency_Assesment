/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Aptos", "Segoe UI", "sans-serif"],
        display: ["Georgia", "Cambria", "serif"]
      },
      colors: {
        ink: "#17211b",
        moss: "#526653",
        linen: "#f4efe5",
        clay: "#b86743",
        slateblue: "#40546b",
        gold: "#d5a642"
      },
      boxShadow: {
        card: "0 20px 70px rgba(23, 33, 27, 0.12)"
      }
    }
  },
  plugins: []
};
