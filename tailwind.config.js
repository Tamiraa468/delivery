/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FFD700",
        secondary: "#2196F3",
        success: "#4CAF50",
        danger: "#FF6B6B",
        warning: "#FF9800",
        light: "#f5f5f5",
        dark: "#2C2C2C",
      },
    },
  },
  plugins: [],
};
