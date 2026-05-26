/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#6C63FF", 50: "#EEEDFF", 100: "#DDDBFF", 200: "#BBB7FF", 300: "#9993FF", 400: "#7B73FF", 500: "#6C63FF", 600: "#5546E0", 700: "#3F2CC1", 800: "#2A16A2", 900: "#180B83" },
        accent: { DEFAULT: "#00E5FF", 50: "#E0FBFF", 100: "#B3F5FF", 200: "#80EEFF", 300: "#4DE6FF", 400: "#26DFFF", 500: "#00E5FF", 600: "#00B8CC", 700: "#008B99", 800: "#005E66", 900: "#003133" },
      },
    },
  },
  plugins: [],
}
